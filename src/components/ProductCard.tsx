import type { Product } from "@/lib/products";

export function ProductCard({ product }: { product: Product }) {
  return (
    <article className="group">
      <div className="aspect-[4/5] overflow-hidden bg-muted">
        {product.image && (
          <img
            src={product.image}
            alt={product.name}
            loading="lazy"
            className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.02]"
          />
        )}
      </div>
      <div className="flex items-baseline justify-between gap-3 pt-4">
        <p className="text-sm tracking-tight">{product.name}</p>
        {product.price && <p className="text-sm tabular-nums">{product.price}</p>}
      </div>
    </article>
  );
}
