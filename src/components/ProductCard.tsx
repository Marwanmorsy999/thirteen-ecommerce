import { Link } from "@tanstack/react-router";
import type { Product } from "@/lib/products";

export function ProductCard({ product }: { product: Product }) {
  const lowStock = product.sizes.some((s) => s.stock > 0 && s.stock <= 3);
  const soldOut = product.sizes.every((s) => s.stock === 0);
  return (
    <Link
      to="/product/$slug"
      params={{ slug: product.slug }}
      className="group block"
    >
      <div className="relative aspect-[4/5] bg-muted overflow-hidden card-img-stack">
        <img
          src={product.images[0]}
          alt={product.name}
          loading="lazy"
          className="primary absolute inset-0 w-full h-full object-cover"
        />
        {product.images[1] && (
          <img
            src={product.images[1]}
            alt=""
            loading="lazy"
            className="secondary absolute inset-0 w-full h-full object-cover opacity-0"
          />
        )}
        {(lowStock || soldOut) && (
          <span className="absolute top-3 left-3 eyebrow text-[10px] bg-background/90 backdrop-blur px-2 py-1">
            {soldOut ? "Sold out" : "Low stock"}
          </span>
        )}
      </div>
      <div className="pt-4 flex justify-between items-baseline gap-3">
        <div>
          <p className="text-sm tracking-tight">{product.name}</p>
          <p className="text-xs text-muted-foreground mt-0.5">{product.color}</p>
        </div>
        <p className="text-sm tabular-nums">{product.price.toLocaleString()} EGP</p>
      </div>
    </Link>
  );
}
