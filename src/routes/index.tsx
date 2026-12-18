import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowDown, ArrowRight, ArrowUpRight } from "lucide-react";
import { useEffect } from "react";
import { ProductCard } from "@/components/ProductCard";
import { collectionPhoto } from "@/lib/products";
import { useProducts } from "@/hooks/useProducts";
import campaignPhoto from "@/assets/campaign-red-wall.webp";

export const Route = createFileRoute("/")({
  component: HomePage,
});

function HomePage() {
  const { products, error, loading, connected } = useProducts();

  useEffect(() => {
    document.title = "We Run Nothing — Field Edition";
  }, []);

  const featured = products.filter((product) => product.featured);

  return (
    <div>
      <section className="relative mx-2 mt-2 h-[calc(100svh-92px)] min-h-[590px] max-h-[900px] overflow-hidden bg-field md:mx-4 md:mt-4 md:min-h-[650px]">
        <img
          src={campaignPhoto}
          alt="Model wearing camouflage trousers beside a weathered red wall"
          fetchPriority="high"
          className="absolute inset-0 h-full w-full object-cover object-[58%_center] md:object-center"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/15 to-black/25" />
        <div className="absolute inset-x-0 top-0 flex items-start justify-between px-5 pt-5 text-background md:px-9 md:pt-8">
          <p className="eyebrow text-[9px] text-white/80 md:text-[10px]">
            Field edition&nbsp; / &nbsp;No. 01
          </p>
          <p className="eyebrow text-[9px] text-white/80 md:text-[10px]">
            Two colorways&nbsp; · &nbsp;One study
          </p>
        </div>
        <div className="absolute inset-x-0 bottom-0 px-5 pb-8 text-background md:px-10 md:pb-12">
          <div className="grid gap-8 md:grid-cols-12 md:items-end">
            <div className="md:col-span-8">
              <p className="eyebrow mb-4 text-[10px] text-white/75 md:text-xs">
                Camouflage, out in the open
              </p>
              <h1 className="display max-w-5xl text-[clamp(3.7rem,10.5vw,9rem)] leading-[0.79] tracking-[-0.075em] text-white">
                Off the main
                <br />
                road.
              </h1>
            </div>
            <div className="flex flex-col items-start gap-5 md:col-span-4 md:items-end md:pb-1">
              <p className="max-w-xs text-sm leading-relaxed text-white/80 md:text-right">
                Two camo colorways. A new point of view on an everyday uniform.
              </p>
              <Link
                to="/shop"
                className="inline-flex items-center gap-5 border-b border-white/70 pb-3 eyebrow text-[10px] text-white transition-colors hover:border-clay hover:text-[#d5a18e]"
              >
                Explore the collection
                <ArrowUpRight className="h-4 w-4" strokeWidth={1.5} />
              </Link>
            </div>
          </div>
          <a
            href="#collection"
            aria-label="Scroll to the collection"
            className="absolute bottom-9 right-5 hidden h-11 w-11 items-center justify-center rounded-full border border-white/50 text-white transition-colors hover:bg-white hover:text-field md:flex md:right-10"
          >
            <ArrowDown className="h-4 w-4" strokeWidth={1.4} />
          </a>
        </div>
      </section>

      <section id="collection" className="px-5 py-20 md:px-10 md:py-32">
        <div className="mb-8 flex items-center justify-between border-b border-border pb-4 md:mb-12">
          <p className="eyebrow text-muted-foreground">01&nbsp; / &nbsp;The collection</p>
          <p className="eyebrow hidden text-[10px] text-muted-foreground sm:block">
            Field&nbsp; — &nbsp;Stone
          </p>
        </div>
        <div className="grid gap-10 md:grid-cols-12 md:items-center md:gap-8">
          <div className="md:col-span-4 md:col-start-1">
            <h2 className="display text-[clamp(2.9rem,6vw,5.5rem)] leading-[0.9] tracking-[-0.065em]">
              Two shades.
              <br />
              One point of view.
            </h2>
            <p className="mt-6 max-w-sm text-sm leading-[1.8] text-muted-foreground md:text-base">
              A closer look at the camo trouser in olive field and cool stone. Pick your side of the
              story.
            </p>
            <Link
              to="/shop"
              className="mt-8 inline-flex items-center gap-3 eyebrow text-[10px] transition-colors hover:text-clay"
            >
              Shop both colorways
              <ArrowRight className="h-4 w-4" strokeWidth={1.4} />
            </Link>
          </div>
          <figure className="relative md:col-span-7 md:col-start-6">
            <img
              src={collectionPhoto}
              alt="Two camouflage trousers laid side by side in olive and stone colorways"
              loading="lazy"
              className="aspect-[1.25] w-full object-cover md:aspect-[1.35]"
            />
            <figcaption className="absolute inset-x-0 bottom-0 flex items-end justify-between bg-gradient-to-t from-black/65 to-transparent px-5 pb-4 pt-16 text-white md:px-7 md:pb-6">
              <span className="eyebrow text-[9px]">The camo study</span>
              <span className="eyebrow text-[9px]">01 — 02</span>
            </figcaption>
          </figure>
        </div>
      </section>

      <section className="border-y border-border bg-[#ece8de] px-5 py-20 md:px-10 md:py-28">
        <div className="mb-10 flex items-end justify-between md:mb-14">
          <div>
            <p className="eyebrow text-muted-foreground">02&nbsp; / &nbsp;Choose your colorway</p>
            <h2 className="display mt-4 text-4xl tracking-[-0.05em] md:text-6xl">
              The field edit.
            </h2>
          </div>
          <Link
            to="/shop"
            className="hidden items-center gap-2 eyebrow text-[10px] transition-colors hover:text-clay sm:inline-flex"
          >
            View all
            <ArrowUpRight className="h-4 w-4" />
          </Link>
        </div>
        <div className="grid gap-x-5 gap-y-12 md:grid-cols-2 md:gap-x-8">
          {loading ? (
            <p className="text-sm text-muted-foreground">Loading the collection…</p>
          ) : error ? (
            <p role="status" className="text-sm text-muted-foreground">
              The collection is temporarily unavailable. Please try again soon.
            </p>
          ) : featured.length ? (
            featured.map((product) => <ProductCard key={product.slug} product={product} />)
          ) : (
            <p className="text-sm text-muted-foreground">
              {connected
                ? "The field edit is being prepared. Check back shortly."
                : "The collection is being prepared."}
            </p>
          )}
        </div>
      </section>

      <section className="flex flex-col items-start justify-between gap-8 px-5 py-16 md:flex-row md:items-center md:px-10 md:py-20">
        <div>
          <p className="eyebrow text-muted-foreground">
            We Run Nothing&nbsp; — &nbsp;Field edition
          </p>
          <p className="display mt-3 text-3xl md:text-4xl">Take the longer way.</p>
        </div>
        <Link
          to="/shop"
          className="inline-flex items-center gap-3 bg-field px-6 py-4 eyebrow text-[10px] text-background transition-colors hover:bg-clay"
        >
          Shop the edit
          <ArrowUpRight className="h-4 w-4" />
        </Link>
      </section>
    </div>
  );
}
