import { useEffect, useState } from "react";
import { demoProducts, type Product } from "@/lib/products";
import { supabase } from "@/lib/supabase";

type ProductRow = {
  id: string;
  slug: string;
  name: string;
  colorway: string;
  description: string;
  price: number;
  currency: string;
  stock: number;
  image_url: string | null;
  images: string[] | null;
  swatch: string;
  edition: string;
  featured: boolean;
  published: boolean;
};

function fromRow(row: ProductRow): Product {
  const images = row.images?.length ? row.images : row.image_url ? [row.image_url] : [];
  return {
    id: row.id,
    slug: row.slug,
    name: row.name,
    colorway: row.colorway,
    description: row.description,
    price: Number(row.price),
    currency: row.currency,
    stock: row.stock,
    image: row.image_url || images[0] || "",
    images,
    swatch: row.swatch,
    edition: row.edition,
    featured: row.featured,
    published: row.published,
  };
}

export function useProducts() {
  const [products, setProducts] = useState<Product[]>(supabase ? [] : demoProducts);
  const [loading, setLoading] = useState(Boolean(supabase));
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!supabase) {
      setProducts(demoProducts);
      setLoading(false);
      return;
    }

    let active = true;
    void supabase
      .from("products")
      .select(
        "id, slug, name, colorway, description, price, currency, stock, image_url, images, swatch, edition, featured, published"
      )
      .eq("published", true)
      .order("created_at", { ascending: false })
      .then(({ data, error: queryError }) => {
        if (!active) return;
        if (queryError) {
          setError(queryError.message);
          setProducts([]);
        } else {
          setProducts(((data || []) as ProductRow[]).map(fromRow));
        }
        setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  return { products, loading, error, connected: Boolean(supabase) };
}
