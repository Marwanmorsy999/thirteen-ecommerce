import { createFileRoute, notFound, Link } from "@tanstack/react-router";
import { useEffect, useState, useCallback } from "react";
import { getProduct, products, type Product } from "@/lib/products";
import { ProductCard } from "@/components/ProductCard";
import { useCart } from "@/lib/cart";
import { Check } from "lucide-react";

export const Route = createFileRoute("/product/$slug")({
  loader: ({ params }) => {
    const product = getProduct(params.slug);
    if (!product) throw notFound();
    return { product };
  },
  notFoundComponent: () => (
    <div className="px-10 py-32 text-center">
      <h1 className="display text-3xl">Piece not found</h1>
      <Link to="/shop" className="mt-6 inline-flex eyebrow underline underline-offset-[6px]">
        Return to shop
      </Link>
    </div>
  ),
  component: ProductPage,
});

function ProductPage() {
  const { product } = Route.useLoaderData() as { product: Product };
  const { add } = useCart();

  const firstAvailable = product.sizes.find((s) => s.stock > 0)?.label ?? product.sizes[0].label;
  const [size, setSize] = useState(firstAvailable);
  const [activeImg, setActiveImg] = useState(0);
  const [added, setAdded] = useState(false);

  const selected = product.sizes.find((s) => s.label === size);
  const related = products.filter((p) => p.slug !== product.slug).slice(0, 3);

  // Reset state when navigating between products
  useEffect(() => {
    setSize(firstAvailable);
    setActiveImg(0);
    setAdded(false);
  }, [product.slug, firstAvailable]);

  useEffect(() => {
    document.title = `${product.name} — ${product.color} — 13`;
  }, [product.name, product.color]);

  const handleAdd = useCallback(() => {
    if (!selected || selected.stock === 0) return;
    add(product, size);
    setAdded(true);
    setTimeout(() => setAdded(false), 2000);
  }, [add, product, size, selected]);

  return (
    <div>
      <div className="grid md:grid-cols-12 gap-0 md:gap-10">
        {/* Gallery */}
        <div className="md:col-span-7 lg:col-span-8">
          {/* Main image */}
          <div className="aspect-[4/5] bg-muted overflow-hidden">
            <img
              key={activeImg}
              src={product.images[activeImg]}
              alt={`${product.name} — ${product.color} view ${activeImg + 1}`}
              loading="eager"
              className="w-full h-full object-cover"
            />
          </div>
          {/* Thumbnails */}
          {product.images.length > 1 && (
            <div className="flex gap-2 mt-2 px-0">
              {product.images.map((src, i) => (
                <button
                  key={i}
                  onClick={() => setActiveImg(i)}
                  aria-label={`View image ${i + 1}`}
                  aria-pressed={i === activeImg}
                  className={`w-16 h-20 bg-muted overflow-hidden shrink-0 transition-opacity ${
                    i === activeImg ? "ring-1 ring-foreground" : "opacity-50 hover:opacity-80"
                  }`}
                >
                  <img src={src} alt="" className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Info panel */}
        <div className="md:col-span-5 lg:col-span-4 px-5 md:pr-10 md:pl-0 py-10 md:py-16 md:sticky md:top-20 self-start">
          <p className="eyebrow text-muted-foreground">{product.category}</p>
          <h1 className="display text-3xl md:text-4xl mt-3">{product.name}</h1>
          <p className="text-sm text-muted-foreground mt-1">{product.color}</p>
          <p className="mt-6 text-lg tabular-nums">{product.price.toLocaleString()} EGP</p>

          <p className="mt-8 text-sm text-foreground/80 leading-relaxed">{product.description}</p>

          {/* Size selector */}
          <div className="mt-10">
            <div className="flex items-center justify-between mb-3">
              <span className="eyebrow text-muted-foreground">Size</span>
              <button
                className="eyebrow text-[10px] underline underline-offset-4 hover:opacity-60"
                aria-label="Open size guide"
              >
                Size guide
              </button>
            </div>
            <div className="grid grid-cols-5 gap-2" role="group" aria-label="Select size">
              {product.sizes.map((s) => {
                const isSelected = s.label === size;
                const disabled = s.stock === 0;
                return (
                  <button
                    key={s.label}
                    disabled={disabled}
                    onClick={() => setSize(s.label)}
                    aria-pressed={isSelected}
                    aria-label={`Size ${s.label}${disabled ? ", sold out" : ""}`}
                    className={`py-3 text-sm border transition-all ${
                      isSelected
                        ? "bg-foreground text-background border-foreground"
                        : "border-border hover:border-foreground"
                    } ${disabled ? "line-through opacity-40 cursor-not-allowed hover:border-border" : ""}`}
                  >
                    {s.label}
                  </button>
                );
              })}
            </div>
            {selected && selected.stock > 0 && selected.stock <= 3 && (
              <p className="mt-3 eyebrow text-[10px] text-muted-foreground">
                Only {selected.stock} left in {selected.label}
              </p>
            )}
          </div>

          {/* Add to bag */}
          <button
            onClick={handleAdd}
            disabled={selected?.stock === 0 || added}
            aria-live="polite"
            className={`mt-6 w-full py-4 eyebrow transition-all duration-300 flex items-center justify-center gap-2 ${
              added
                ? "bg-foreground/80 text-background cursor-default"
                : selected?.stock === 0
                ? "bg-foreground/20 text-foreground/40 cursor-not-allowed"
                : "bg-foreground text-background hover:opacity-90"
            }`}
          >
            {added ? (
              <>
                <Check className="w-3.5 h-3.5" strokeWidth={2} />
                Added to bag
              </>
            ) : selected?.stock === 0 ? (
              "Sold out"
            ) : (
              "Add to bag"
            )}
          </button>

          {/* Product details */}
          <dl className="mt-12 border-t border-border pt-6 space-y-4 text-sm">
            <div className="flex justify-between gap-6">
              <dt className="text-muted-foreground">Fabric</dt>
              <dd className="text-right">{product.fabric}</dd>
            </div>
            <div className="flex justify-between gap-6">
              <dt className="text-muted-foreground">Fit</dt>
              <dd className="text-right">Relaxed — below the knee</dd>
            </div>
            <div className="flex justify-between gap-6">
              <dt className="text-muted-foreground">Made in</dt>
              <dd className="text-right">Portugal</dd>
            </div>
            <div className="flex justify-between gap-6">
              <dt className="text-muted-foreground">Care</dt>
              <dd className="text-right">Machine wash cold, tumble dry low</dd>
            </div>
          </dl>
        </div>
      </div>

      {/* Related */}
      {related.length > 0 && (
        <section className="px-5 md:px-10 mt-28 md:mt-40 pb-32">
          <h2 className="display text-3xl md:text-4xl mb-10">You may also like</h2>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-x-4 md:gap-x-8 gap-y-12">
            {related.map((p) => (
              <ProductCard key={p.slug} product={p} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
