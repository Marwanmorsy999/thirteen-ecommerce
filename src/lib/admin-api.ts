import type { Product } from "@/lib/products";
import { requireSupabase } from "@/lib/supabase";

export type ProductInput = Omit<Product, "id" | "price"> & { price: number };
export type OrderStatus =
  | "pending"
  | "confirmed"
  | "packed"
  | "shipped"
  | "delivered"
  | "cancelled";

export type OrderLine = {
  product_id: string;
  slug: string;
  name: string;
  colorway: string;
  image_url: string | null;
  quantity: number;
  unit_price: number;
  line_total: number;
};

export type StoreOrder = {
  id: string;
  order_number: number;
  customer_name: string;
  customer_phone: string;
  customer_email: string | null;
  customer_address: string;
  customer_city: string;
  customer_notes: string;
  status: OrderStatus;
  payment_method: string;
  currency: string;
  subtotal: number;
  items: OrderLine[];
  created_at: string;
  updated_at: string;
};

type ProductRow = {
  id: string;
  slug: string;
  name: string;
  colorway: string;
  description: string | null;
  price: number | string;
  currency: string | null;
  stock: number;
  image_url: string | null;
  images: string[] | null;
  swatch: string | null;
  edition: string | null;
  featured: boolean;
  published: boolean;
};

export async function listAdminProducts(): Promise<Product[]> {
  const client = requireSupabase();
  const { data, error } = await client
    .from("products")
    .select("*")
    .order("created_at", { ascending: false });
  if (error) throw error;

  return ((data || []) as ProductRow[]).map((row) => {
    const images = row.images?.length ? row.images : row.image_url ? [row.image_url] : [];
    return {
      id: row.id,
      slug: row.slug,
      name: row.name,
      colorway: row.colorway,
      description: row.description || "",
      price: Number(row.price),
      currency: row.currency || "",
      stock: Number(row.stock),
      image: row.image_url || images[0] || "",
      images,
      swatch: row.swatch || "#74745d",
      edition: row.edition || "",
      featured: Boolean(row.featured),
      published: Boolean(row.published),
    };
  });
}

export async function saveProduct(input: ProductInput, id?: string): Promise<void> {
  const client = requireSupabase();
  const payload = {
    slug: input.slug,
    name: input.name,
    colorway: input.colorway,
    description: input.description,
    price: input.price,
    currency: input.currency,
    stock: input.stock,
    image_url: input.image || input.images[0] || null,
    images: input.images,
    swatch: input.swatch,
    edition: input.edition,
    featured: input.featured,
    published: input.published,
    updated_at: new Date().toISOString(),
  };

  const result = id
    ? await client.from("products").update(payload).eq("id", id).select("id").maybeSingle()
    : await client.from("products").insert(payload).select("id").single();
  if (result.error) throw result.error;
  if (!result.data) throw new Error("This product no longer exists. Refresh the catalog and try again.");
}

export async function deleteProduct(id: string): Promise<void> {
  const client = requireSupabase();
  const { error } = await client.from("products").delete().eq("id", id);
  if (error) throw error;
}

export async function uploadProductImages(files: File[]): Promise<string[]> {
  const client = requireSupabase();
  const uploaded: { path: string; url: string }[] = [];

  try {
    for (const file of files) {
      if (!["image/jpeg", "image/png", "image/webp", "image/avif"].includes(file.type)) {
        throw new Error(`${file.name} is not a supported product image.`);
      }
      if (file.size > 8 * 1024 * 1024) {
        throw new Error(`${file.name} is larger than 8 MB.`);
      }
      if (uploaded.length >= 10) {
        throw new Error("A product can have at most 10 images.");
      }

      const extension = file.name.split(".").pop()?.toLowerCase() || "jpg";
      const path = `${crypto.randomUUID()}.${extension}`;
      const { error } = await client.storage.from("product-images").upload(path, file, {
        cacheControl: "31536000",
        contentType: file.type,
        upsert: false,
      });
      if (error) throw error;
      const url = client.storage.from("product-images").getPublicUrl(path).data.publicUrl;
      uploaded.push({ path, url });
    }
  } catch (error) {
    if (uploaded.length) {
      await client.storage.from("product-images").remove(uploaded.map((image) => image.path));
    }
    throw error;
  }

  return uploaded.map((image) => image.url);
}

export async function removeProductImages(urls: string[]): Promise<void> {
  if (urls.length === 0) return;
  const client = requireSupabase();
  const marker = "/storage/v1/object/public/product-images/";
  const paths = urls
    .map((url) => url.split(marker)[1])
    .filter((path): path is string => Boolean(path));
  if (paths.length === 0) return;
  const { error } = await client.storage.from("product-images").remove(paths);
  if (error) throw error;
}

export async function listOrders(): Promise<StoreOrder[]> {
  const client = requireSupabase();
  const { data, error } = await client
    .from("orders")
    .select("*")
    .order("created_at", { ascending: false });
  if (error) throw error;
  return (data || []) as StoreOrder[];
}

export async function updateOrderStatus(id: string, status: OrderStatus): Promise<void> {
  const client = requireSupabase();
  const { error } = await client.rpc("update_store_order_status", {
    p_order_id: id,
    p_status: status,
  });
  if (error) throw error;
}
