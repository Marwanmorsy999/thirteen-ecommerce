# We Run Nothing — Field Edition

An image-led storefront with Home (`/`) and Shop (`/shop`), plus a separate, protected store admin at `/admin`. The supplied wordmark and campaign photography are preserved. Catalog and order data use Supabase when configured.

## Local development

```bash
npm install
cp .env.example .env.local
```

Set `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` in `.env.local`, then run:

```bash
npm run dev
```

Create a production build and run checks with:

```bash
npm run build
npm run type-check
npm run lint
```

The Supabase anon key is designed for browser use when row-level security is correctly enabled. **Never put a Supabase service-role key in a `VITE_` variable or client code.** For production, set the same two `VITE_` values in your Netlify/Vercel build environment before deploying.

## Supabase setup

1. Create a Supabase project and copy its project URL and public anon key to `.env.local`.
2. In Supabase **SQL Editor**, run `supabase/migrations/20261217000000_storefront_admin.sql`. It creates the product and order tables, RLS policies, public product-image bucket, and transactional order/status functions.
3. In Supabase **Authentication**, create or invite the store owner's user. Public account creation is not part of this app.
4. Grant that user the admin role using the SQL editor (replace the email with the exact invited account):

   ```sql
   update auth.users
   set raw_app_meta_data = coalesce(raw_app_meta_data, '{}'::jsonb) || '{"role":"admin"}'::jsonb
   where email = 'owner@example.com';
   ```

   Sign out and back in after changing app metadata so the JWT contains the new role.

5. Restart the Vite server, then visit `/admin` and sign in with the invited account.
6. Add confirmed product details, real prices, stock, and photography in **Products**. Publish only after verifying those details.

Admin access is checked both in the app and by Supabase RLS. Product writes, order reads, image uploads, and order-status changes require the server-controlled `app_metadata.role = admin` claim. Customer checkout cannot read customer/order records. Public orders can only be created through the SQL RPC, which reads prices from the database, locks product stock, decrements inventory, and stores a pending cash-on-delivery order in one transaction.

When Supabase is not configured, `/admin` shows setup instructions, the storefront uses visual-only sample products, and checkout stays unavailable. No sample prices or order records are invented.

## Checkout and operational limits

Checkout currently supports **cash on delivery only**. The database recalculates item totals and checks/reserves stock at submission; it does not include delivery charges, tax, or size/fit variants. Cancelling an eligible order restores its stock. Order status transitions are validated by the database.

Before launch, confirm product specifications and prices, sizes and per-size inventory, delivery areas/charges, returns/exchanges, customer support details, and who handles new orders. Order emails, public-order CAPTCHA/rate limiting, and delivery/tax rules are not connected yet. Online payments are optional and remain off while cash on delivery is the selected method. Product photos are public for storefront display; detached/deleted product images remain in storage so existing order snapshots retain their image URLs.

## Project layout

```text
src/
├── assets/            # Supplied brand wordmark and optimized fashion photos
├── components/        # Storefront and protected admin UI
├── hooks/             # Supabase-backed public catalog hook
├── lib/               # Supabase client, bag, catalog, and admin/order API
├── routes/            # Home, Shop, and /admin
└── styles.css
supabase/migrations/   # Product/order schema, RLS, storage and COD RPCs
```
