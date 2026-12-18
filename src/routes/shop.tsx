import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowDown, ArrowRight } from "lucide-react";
import { useEffect } from "react";
import { ProductCard } from "@/components/ProductCard";
import { collectionPhoto } from "@/lib/products";
import { useProducts } from "@/hooks/useProducts";

export const Route = createFileRoute("/shop")({
  component: ShopPage,
});

function ShopPage() {
  const { products, error, loading } = useProducts();

  useEffect(() => {
    document.title = "Shop — We Run Nothing";
  }, []);

  return (
    <div>
      <header className="px-5 pb-10 pt-12 md:px-10 md:pb-16 md:pt-20">
        <div className="mb-6 flex items-center justify-between border-b border-border pb-4">
          <p className="eyebrow text-muted-foreground">The field edit&nbsp; / &nbsp;001</p>
          <p className="eyebrow text-[10px] text-muted-foreground">{products.length} colorways</p>
        </div>
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <h1 className="display max-w-4xl text-[clamp(3.5rem,9vw,7.5rem)] leading-[0.83] tracking-[-0.075em]">
            Camo, in two tones.
          </h1>
          <p className="max-w-sm text-sm leading-[1.8] text-muted-foreground md:pb-2 md:text-base">
            One trouser, two different moods. Explore the field and stone colorways.
          </p>
        </div>
      </header>

      <section className="mx-2 overflow-hidden md:mx-4">
        <div className="relative">
          <img
            src={collectionPhoto}
            alt="Field and stone camouflage trousers arranged on a dark ground"
            fetchPriority="high"
            className="aspect-[1.1] w-full object-cover md:aspect-[2.15]"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent" />
          <div className="absolute inset-x-0 bottom-0 flex items-end justify-between p-5 text-white md:p-9">
            <div>
              <p className="eyebrow text-[9px] text-white/75">The product study</p>
              <p className="display mt-2 text-3xl md:text-5xl">A camo, twice told.</p>
            </div>
            <a
              href="#colorways"
              aria-label="Jump to colorways"
              className="grid h-11 w-11 place-items-center rounded-full border border-white/70 transition-colors hover:bg-white hover:text-field"
            >
              <ArrowDown className="h-4 w-4" strokeWidth={1.4} />
            </a>
          </div>
        </div>
      </section>

      <section id="colorways" className="px-5 pb-24 pt-20 md:px-10 md:pb-32 md:pt-28">
        <div className="mb-8 flex items-end justify-between border-b border-border pb-5 md:mb-12">
          <div>
            <p className="eyebrow text-muted-foreground">Select your colorway</p>
            <h2 className="display mt-3 text-3xl tracking-[-0.05em] md:text-5xl">The trousers</h2>
          </div>
          <span className="eyebrow text-[10px] text-muted-foreground">01 — 02</span>
        </div>
        <div className="grid gap-x-5 gap-y-12 md:grid-cols-2 md:gap-x-8">
          {loading ? (
            <p className="text-sm text-muted-foreground">Loading the collection…</p>
          ) : error ? (
            <p role="status" className="text-sm text-muted-foreground">
              The collection is temporarily unavailable. Please try again soon.
            </p>
          ) : products.length ? (
            products.map((product) => <ProductCard key={product.slug} product={product} />)
          ) : (
            <p className="text-sm text-muted-foreground">
              The field edit is being prepared. Check back shortly.
            </p>
          )}
        </div>
      </section>

      <section className="bg-field px-5 py-14 text-background md:px-10 md:py-16">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-center">
          <div>
            <p className="eyebrow text-[10px] text-white/60">Field edition&nbsp; / &nbsp;001</p>
            <p className="display mt-2 text-3xl md:text-4xl">See it from the beginning.</p>
          </div>
          <Link
            to="/"
            className="inline-flex items-center gap-3 self-start border-b border-white/50 pb-3 eyebrow text-[10px] transition-colors hover:text-[#d9aa96] md:self-center"
          >
            Back home
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </section>
    </div>
  );
}
