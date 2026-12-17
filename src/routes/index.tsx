import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect } from "react";
import { ProductCard } from "@/components/ProductCard";
import { products } from "@/lib/products";

export const Route = createFileRoute("/")({
  component: HomePage,
});

function EmptyProductSlots() {
  return (
    <div
      aria-hidden="true"
      className="grid grid-cols-2 gap-x-4 gap-y-12 md:grid-cols-3 md:gap-x-8"
    >
      {Array.from({ length: 3 }, (_, index) => (
        <div
          key={index}
          className="aspect-[4/5] border border-border/50 bg-secondary/50"
        />
      ))}
    </div>
  );
}

function HomePage() {
  useEffect(() => {
    document.title = "Home — Storefront";
  }, []);

  const featured = products.filter((product) => product.featured);

  return (
    <div>
      <section
        aria-label="Home"
        className="relative h-[82vh] min-h-[520px] w-full overflow-hidden bg-muted md:h-[90vh]"
      >
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-br from-muted via-secondary/80 to-background"
        />
        <div className="absolute inset-x-0 bottom-0 flex justify-end px-5 pb-8 md:px-10 md:pb-12">
          <Link
            to="/shop"
            className="inline-flex bg-foreground px-7 py-3.5 eyebrow text-background transition-opacity hover:opacity-80"
          >
            Shop
          </Link>
        </div>
      </section>

      <section
        aria-label="Featured products"
        className="px-5 pb-24 pt-20 md:px-10 md:pb-32 md:pt-28"
      >
        <header className="mb-8 flex items-end justify-between md:mb-12">
          <h1 className="display text-3xl md:text-5xl">Featured</h1>
          <Link
            to="/shop"
            className="eyebrow underline decoration-1 underline-offset-[6px] transition-opacity hover:opacity-60"
          >
            View all
          </Link>
        </header>

        {featured.length > 0 ? (
          <div className="grid grid-cols-2 gap-x-4 gap-y-12 md:grid-cols-3 md:gap-x-8">
            {featured.map((product) => (
              <ProductCard key={product.slug} product={product} />
            ))}
          </div>
        ) : (
          <EmptyProductSlots />
        )}
      </section>
    </div>
  );
}
