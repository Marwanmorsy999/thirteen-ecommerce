-- Storefront catalog, product-image storage, orders, and admin access.
-- Apply this migration in the Supabase SQL editor before configuring /admin.

create or replace function public.is_store_admin()
returns boolean
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select coalesce((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin', false);
$$;

revoke all on function public.is_store_admin() from public;
grant execute on function public.is_store_admin() to anon, authenticated;

create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (length(slug) <= 100 and slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  name text not null check (length(name) between 1 and 120),
  colorway text not null default '' check (length(colorway) <= 120),
  description text not null default '' check (length(description) <= 3000),
  price numeric(10, 2) not null check (price > 0),
  currency text not null check (currency ~ '^[A-Z]{3}$'),
  stock integer not null default 0 check (stock >= 0),
  image_url text,
  images text[] not null default '{}' check (cardinality(images) <= 10),
  swatch text not null default '#74745d' check (swatch ~ '^#[0-9A-Fa-f]{6}$'),
  edition text not null default '' check (length(edition) <= 50),
  featured boolean not null default false,
  published boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (not published or (image_url is not null and btrim(image_url) <> ''))
);

create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  order_number bigint generated always as identity unique,
  customer_name text not null check (length(customer_name) between 2 and 120),
  customer_phone text not null check (length(customer_phone) between 6 and 40),
  customer_email text check (customer_email is null or length(customer_email) <= 320),
  customer_address text not null check (length(customer_address) between 4 and 500),
  customer_city text not null check (length(customer_city) between 2 and 120),
  customer_notes text not null default '' check (length(customer_notes) <= 1000),
  status text not null default 'pending'
    check (status in ('pending', 'confirmed', 'packed', 'shipped', 'delivered', 'cancelled')),
  payment_method text not null default 'cash_on_delivery'
    check (payment_method = 'cash_on_delivery'),
  currency text not null check (currency ~ '^[A-Z]{3}$'),
  subtotal numeric(13, 2) not null check (subtotal >= 0),
  items jsonb not null default '[]'::jsonb
    check (jsonb_typeof(items) = 'array'),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists products_published_created_idx
  on public.products (published, created_at desc);
create index if not exists orders_created_idx
  on public.orders (created_at desc);
create index if not exists orders_status_created_idx
  on public.orders (status, created_at desc);

alter table public.products enable row level security;
alter table public.orders enable row level security;

drop policy if exists "Published products are public" on public.products;
create policy "Published products are public"
  on public.products for select to anon, authenticated
  using (published = true or public.is_store_admin());

drop policy if exists "Admins manage products" on public.products;
create policy "Admins manage products"
  on public.products for all to authenticated
  using (public.is_store_admin())
  with check (public.is_store_admin());

drop policy if exists "Admins read orders" on public.orders;
create policy "Admins read orders"
  on public.orders for select to authenticated
  using (public.is_store_admin());

grant select on public.products to anon, authenticated;
grant insert, update, delete on public.products to authenticated;
grant select on public.orders to authenticated;

-- Anon users create orders only through this transactional RPC. It reloads prices,
-- locks each product row, and reserves stock before recording the COD order.
create or replace function public.place_store_order(
  p_customer_name text,
  p_customer_phone text,
  p_customer_email text,
  p_customer_address text,
  p_customer_city text,
  p_customer_notes text,
  p_items jsonb
)
returns jsonb
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_item jsonb;
  v_product public.products%rowtype;
  v_slug text;
  v_quantity integer;
  v_currency text;
  v_subtotal numeric(13, 2) := 0;
  v_line_total numeric(13, 2);
  v_lines jsonb := '[]'::jsonb;
  v_order public.orders%rowtype;
begin
  if length(trim(coalesce(p_customer_name, ''))) < 2
     or length(trim(p_customer_name)) > 120 then
    raise exception 'Enter a valid name (2–120 characters).';
  end if;
  if length(trim(coalesce(p_customer_phone, ''))) < 6
     or length(trim(p_customer_phone)) > 40 then
    raise exception 'Enter a valid phone number.';
  end if;
  if length(trim(coalesce(p_customer_address, ''))) < 4
     or length(trim(p_customer_address)) > 500
     or length(trim(coalesce(p_customer_city, ''))) < 2
     or length(trim(p_customer_city)) > 120 then
    raise exception 'Enter a delivery address and city.';
  end if;
  if length(coalesce(p_customer_email, '')) > 320 then
    raise exception 'Email address is too long.';
  end if;
  if length(coalesce(p_customer_notes, '')) > 1000 then
    raise exception 'Delivery notes must be 1000 characters or fewer.';
  end if;
  if p_items is null or jsonb_typeof(p_items) <> 'array' then
    raise exception 'Your bag is empty or contains too many items.';
  end if;
  if jsonb_array_length(p_items) < 1 or jsonb_array_length(p_items) > 30 then
    raise exception 'Your bag is empty or contains too many items.';
  end if;
  if exists (
    select 1
    from jsonb_array_elements(p_items) as submitted_items(item)
    group by item ->> 'slug'
    having count(*) > 1
  ) then
    raise exception 'Each product may appear only once in the bag.';
  end if;

  for v_item in
    select item from jsonb_array_elements(p_items) as order_items(item)
    order by item ->> 'slug'
  loop
    v_slug := trim(coalesce(v_item ->> 'slug', ''));
    v_quantity := (v_item ->> 'quantity')::integer;
    if v_slug = '' or v_quantity is null or v_quantity < 1 or v_quantity > 10 then
      raise exception 'An item or quantity is invalid.';
    end if;

    select * into v_product
    from public.products
    where slug = v_slug and published = true
    for update;

    if not found then
      raise exception 'A product in your bag is no longer available.';
    end if;
    if v_product.stock < v_quantity then
      raise exception 'Not enough stock for %.', v_product.name;
    end if;
    if v_currency is null then
      v_currency := v_product.currency;
    elsif v_currency <> v_product.currency then
      raise exception 'Your bag contains products in different currencies.';
    end if;

    v_line_total := v_product.price * v_quantity;
    v_subtotal := v_subtotal + v_line_total;
    update public.products
      set stock = stock - v_quantity,
          updated_at = now()
      where id = v_product.id;

    v_lines := v_lines || jsonb_build_array(jsonb_build_object(
      'product_id', v_product.id,
      'slug', v_product.slug,
      'name', v_product.name,
      'colorway', v_product.colorway,
      'image_url', v_product.image_url,
      'quantity', v_quantity,
      'unit_price', v_product.price,
      'line_total', v_line_total
    ));
  end loop;

  insert into public.orders (
    customer_name,
    customer_phone,
    customer_email,
    customer_address,
    customer_city,
    customer_notes,
    status,
    payment_method,
    currency,
    subtotal,
    items
  ) values (
    trim(p_customer_name),
    trim(p_customer_phone),
    nullif(trim(coalesce(p_customer_email, '')), ''),
    trim(p_customer_address),
    trim(p_customer_city),
    trim(coalesce(p_customer_notes, '')),
    'pending',
    'cash_on_delivery',
    v_currency,
    v_subtotal,
    v_lines
  ) returning * into v_order;

  return jsonb_build_object(
    'id', v_order.id,
    'order_number', v_order.order_number,
    'currency', v_order.currency,
    'subtotal', v_order.subtotal
  );
end;
$$;

revoke all on function public.place_store_order(text, text, text, text, text, text, jsonb) from public;
grant execute on function public.place_store_order(text, text, text, text, text, text, jsonb)
  to anon, authenticated;

create or replace function public.update_store_order_status(
  p_order_id uuid,
  p_status text
)
returns void
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_order public.orders%rowtype;
  v_item jsonb;
  v_allowed boolean;
begin
  if not public.is_store_admin() then
    raise exception 'Admin access required.' using errcode = '42501';
  end if;
  if p_status is null or p_status not in ('pending', 'confirmed', 'packed', 'shipped', 'delivered', 'cancelled') then
    raise exception 'Invalid order status.';
  end if;

  select * into v_order from public.orders where id = p_order_id for update;
  if not found then
    raise exception 'Order not found.';
  end if;

  v_allowed := case v_order.status
    when 'pending' then p_status in ('pending', 'confirmed', 'cancelled')
    when 'confirmed' then p_status in ('confirmed', 'packed', 'cancelled')
    when 'packed' then p_status in ('packed', 'shipped', 'cancelled')
    when 'shipped' then p_status in ('shipped', 'delivered')
    when 'delivered' then p_status = 'delivered'
    when 'cancelled' then p_status = 'cancelled'
    else false
  end;
  if not v_allowed then
    raise exception 'That order status transition is not allowed.';
  end if;

  if p_status = 'cancelled' and v_order.status <> 'cancelled' then
    for v_item in
      select item from jsonb_array_elements(v_order.items) as order_items(item)
      order by item ->> 'slug'
    loop
      update public.products
        set stock = stock + coalesce((v_item ->> 'quantity')::integer, 0),
            updated_at = now()
        where id = (v_item ->> 'product_id')::uuid;
    end loop;
  end if;

  update public.orders
    set status = p_status, updated_at = now()
    where id = p_order_id;
end;
$$;

revoke all on function public.update_store_order_status(uuid, text) from public;
grant execute on function public.update_store_order_status(uuid, text) to authenticated;

-- Public, read-only product imagery; uploads/edits/deletes require a signed-in admin.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'product-images',
  'product-images',
  true,
  8388608,
  array['image/jpeg', 'image/png', 'image/webp', 'image/avif']
)
on conflict (id) do update
  set public = true,
      file_size_limit = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "Public can read product images" on storage.objects;
create policy "Public can read product images"
  on storage.objects for select
  using (bucket_id = 'product-images');

drop policy if exists "Admins upload product images" on storage.objects;
create policy "Admins upload product images"
  on storage.objects for insert to authenticated
  with check (bucket_id = 'product-images' and public.is_store_admin());

drop policy if exists "Admins update product images" on storage.objects;
create policy "Admins update product images"
  on storage.objects for update to authenticated
  using (bucket_id = 'product-images' and public.is_store_admin())
  with check (bucket_id = 'product-images' and public.is_store_admin());

drop policy if exists "Admins delete product images" on storage.objects;
create policy "Admins delete product images"
  on storage.objects for delete to authenticated
  using (bucket_id = 'product-images' and public.is_store_admin());
