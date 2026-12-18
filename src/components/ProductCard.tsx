import { useState } from "react";
import { ArrowUpRight, Check } from "lucide-react";
import type { Product } from "@/lib/products";
import { useBag } from "@/lib/use-bag";

export function ProductCard({ product }: { product: Product }) {
  const { add, items } = useBag();
  const [added, setAdded] = useState(false);
  const inBag = items.find((item) => item.product.slug === product.slug)?.quantity || 0;
  const available = Boolean(product.id && product.price && product.stock > 0 && product.published);
  const quantityLimit = product.id ? Math.min(product.stock, 10) : 0;
  const canAdd = available && inBag < quantityLimit;

  const handleAdd = () => {
    if (!canAdd) return;
    add(product);
    setAdded(true);
    window.setTimeout(() => setAdded(false), 1800);
  };

  return (
    <article className="group">
      <div className="relative aspect-[4/5] overflow-hidden bg-secondary">
        <img
          src={product.image}
          alt={`${product.name}, ${product.colorway}`}
          loading="lazy"
          className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.025]"
        />
        <div className="absolute inset-x-0 top-0 flex items-center justify-between p-4 text-background md:p-5">
          <span className="eyebrow text-[10px] drop-shadow">FIELD EDIT</span>
          <span className="grid h-9 w-9 place-items-center rounded-full border border-white/60 text-xs backdrop-blur-sm">
            {product.edition}
          </span>
        </div>
        {product.id && product.stock === 0 && (
          <span className="absolute bottom-4 left-4 bg-background/90 px-3 py-2 eyebrow text-[9px]">
            Sold out
          </span>
        )}
      </div>

      <div className="flex items-start justify-between gap-4 pt-4">
        <div>
          <h3 className="display text-xl md:text-2xl">{product.name}</h3>
          <div className="mt-2 flex items-center gap-2 text-xs text-muted-foreground">
            <span
              aria-hidden="true"
              className="h-3 w-3 rounded-full border border-foreground/15"
              style={{ backgroundColor: product.swatch }}
            />
            <span>{product.colorway}</span>
          </div>
        </div>
        <div className="text-right">
          <span className="eyebrow pt-1 text-[10px] text-muted-foreground">
            {product.edition} / 02
          </span>
          <p className="mt-2 text-sm tabular-nums">
            {product.price ? money(product.price, product.currency) : "Price to be confirmed"}
          </p>
        </div>
      </div>

      <button
        type="button"
        onClick={handleAdd}
        disabled={!canAdd}
        aria-live="polite"
        className="mt-5 flex w-full items-center justify-between border-b border-foreground/30 py-3 text-left eyebrow text-[10px] transition-colors hover:border-clay hover:text-clay disabled:cursor-not-allowed disabled:border-border disabled:text-muted-foreground"
      >
        <span>
          {added
            ? "Added to bag"
            : !product.id
              ? "Product details coming soon"
              : product.stock === 0
                ? "Out of stock"
                : inBag >= quantityLimit
                  ? "Order limit reached"
                  : "Add to bag"}
        </span>
        {added ? <Check className="h-4 w-4" /> : <ArrowUpRight className="h-4 w-4" />}
      </button>
    </article>
  );
}

function money(value: number, currency: string) {
  try {
    return new Intl.NumberFormat("en", {
      style: "currency",
      currency,
      maximumFractionDigits: 2,
    }).format(value);
  } catch {
    return `${currency} ${value.toFixed(2)}`;
  }
}
