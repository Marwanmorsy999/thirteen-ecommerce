import { createFileRoute } from "@tanstack/react-router";
import { useEffect } from "react";
import { ProductCard } from "@/components/ProductCard";
import { products } from "@/lib/products";

export const Route = createFileRoute("/shop")({
  component: ShopPage,
});

function ShopPage() {
  useEffect(() => {
    document.title = "Shop — Storefront";
  }, []);

  return (
    <div className="px-5 pb-24 pt-12 md:px-10 md:pb-32 md:pt-20">
      <header className="mb-10 flex items-end justify-between md:mb-16">
        <h1 className="display text-4xl md:text-6xl">Shop</h1>
        <p className="eyebrow text-muted-foreground">
          {products.length} {products.length === 1 ? "item" : "items"}
        </p>
      </header>

      {products.length > 0 ? (
        <div className="grid grid-cols-2 gap-x-4 gap-y-12 md:grid-cols-3 md:gap-x-8">
          {products.map((product) => (
            <ProductCard key={product.slug} product={product} />
          ))}
        </div>
      ) : (
        <div className="grid min-h-[42vh] place-items-center border-y border-border">
          <p className="display text-xl text-muted-foreground">No products yet.</p>
        </div>
      )}
    </div>
  );
}
