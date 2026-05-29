import { createFileRoute } from "@tanstack/react-router";
import { useEffect } from "react";
import { products } from "@/lib/products";
import { ProductCard } from "@/components/ProductCard";

export const Route = createFileRoute("/shop")({
  component: ShopPage,
});

function ShopPage() {
  useEffect(() => {
    document.title = "Shop — 13";
  }, []);

  return (
    <div className="px-5 md:px-10 pt-12 md:pt-20 pb-32">
      <header className="flex items-end justify-between mb-10 md:mb-16">
        <div>
         <p className="eyebrow text-muted-foreground">Masterbasics Drop</p>
          <h1 className="display text-4xl md:text-6xl mt-4">All Pieces</h1>
        </div>
        <p className="eyebrow text-muted-foreground hidden md:block">{products.length} items</p>
      </header>
      <div className="grid grid-cols-2 md:grid-cols-3 gap-x-4 md:gap-x-8 gap-y-12">
        {products.map((p) => (
          <ProductCard key={p.slug} product={p} />
        ))}
      </div>
    </div>
  );
}
