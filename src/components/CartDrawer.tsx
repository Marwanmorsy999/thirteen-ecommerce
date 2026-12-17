import { Link } from "@tanstack/react-router";
import { Minus, Plus, X } from "lucide-react";
import { useEffect, useRef } from "react";
import type { BagItem } from "@/lib/bag-context";

export function CartDrawer({
  open,
  onClose,
  items,
  onRemove,
  onQuantityChange,
}: {
  open: boolean;
  onClose: () => void;
  items: BagItem[];
  onRemove: (slug: string) => void;
  onQuantityChange: (slug: string, quantity: number) => void;
}) {
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const drawerRef = useRef<HTMLElement>(null);
  const count = items.reduce((total, item) => total + item.quantity, 0);

  useEffect(() => {
    if (!open) return;

    const previousOverflow = document.body.style.overflow;
    const previousFocus = document.activeElement as HTMLElement | null;
    document.body.style.overflow = "hidden";
    closeButtonRef.current?.focus();

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onClose();
        return;
      }
      if (event.key !== "Tab" || !drawerRef.current) return;

      const focusable = Array.from(
        drawerRef.current.querySelectorAll<HTMLElement>(
          'button, a[href], [tabindex]:not([tabindex="-1"])'
        )
      ).filter((element) => !element.hasAttribute("disabled"));
      if (focusable.length === 0) return;

      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", onKeyDown);
      previousFocus?.focus();
    };
  }, [open, onClose]);

  return (
    <div
      className={`fixed inset-0 z-50 transition-opacity duration-500 ${
        open ? "pointer-events-auto opacity-100" : "pointer-events-none opacity-0"
      }`}
      aria-hidden={!open}
    >
      <button
        className="absolute inset-0 h-full w-full bg-foreground/40 backdrop-blur-sm"
        onClick={onClose}
        aria-label="Close bag"
        tabIndex={open ? 0 : -1}
      />
      <aside
        ref={drawerRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="bag-heading"
        className={`absolute bottom-0 right-0 top-0 flex w-full flex-col border-l border-border bg-background transition-transform duration-500 ease-cart sm:w-[460px] ${
          open ? "translate-x-0" : "translate-x-full"
        }`}
      >
        <div className="flex h-[72px] shrink-0 items-center justify-between border-b border-border px-6 md:px-8">
          <h2 id="bag-heading" className="eyebrow">
            Your bag <span className="text-muted-foreground">({count})</span>
          </h2>
          <button
            ref={closeButtonRef}
            onClick={onClose}
            aria-label="Close bag"
            tabIndex={open ? 0 : -1}
            className="-mr-1 p-1 transition-opacity hover:opacity-60"
          >
            <X className="h-5 w-5" strokeWidth={1.4} />
          </button>
        </div>

        {items.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-5 px-8 text-center">
            <p className="display text-3xl">Nothing in the bag.</p>
            <p className="max-w-xs text-sm leading-relaxed text-muted-foreground">
              Explore the two colorways and find your way into the field edit.
            </p>
            <Link
              to="/shop"
              onClick={onClose}
              tabIndex={open ? 0 : -1}
              className="inline-flex bg-foreground px-6 py-3 eyebrow text-background transition-opacity hover:opacity-80"
            >
              Shop the edit
            </Link>
          </div>
        ) : (
          <>
            <div className="flex-1 overflow-y-auto">
              <ul aria-label="Bag items" className="divide-y divide-border">
                {items.map(({ product, quantity }) => (
                  <li key={product.slug} className="grid grid-cols-[88px_1fr] gap-4 p-5 md:p-6">
                    <img src={product.image} alt="" className="h-28 w-[88px] object-cover" />
                    <div className="flex min-w-0 flex-col">
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <p className="display text-lg">{product.name}</p>
                          <p className="mt-1 text-xs text-muted-foreground">{product.colorway}</p>
                        </div>
                        <button
                          onClick={() => onRemove(product.slug)}
                          aria-label={`Remove ${product.name} from bag`}
                          tabIndex={open ? 0 : -1}
                          className="text-[10px] uppercase tracking-wider text-muted-foreground transition-colors hover:text-clay"
                        >
                          Remove
                        </button>
                      </div>
                      <div className="mt-auto flex items-center gap-3 pt-3">
                        <button
                          onClick={() => onQuantityChange(product.slug, quantity - 1)}
                          aria-label={`Decrease ${product.name} quantity`}
                          tabIndex={open ? 0 : -1}
                          className="grid h-7 w-7 place-items-center border border-border"
                        >
                          <Minus className="h-3 w-3" />
                        </button>
                        <span className="min-w-4 text-center text-sm tabular-nums">{quantity}</span>
                        <button
                          onClick={() => onQuantityChange(product.slug, quantity + 1)}
                          aria-label={`Increase ${product.name} quantity`}
                          tabIndex={open ? 0 : -1}
                          className="grid h-7 w-7 place-items-center border border-border"
                        >
                          <Plus className="h-3 w-3" />
                        </button>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
            <div className="border-t border-border px-6 py-5 md:px-8">
              <p className="text-xs leading-relaxed text-muted-foreground">
                Pricing and checkout will be added with the new store details.
              </p>
              <Link
                to="/shop"
                onClick={onClose}
                tabIndex={open ? 0 : -1}
                className="mt-4 flex w-full items-center justify-center bg-foreground py-4 eyebrow text-background transition-opacity hover:opacity-80"
              >
                Continue shopping
              </Link>
            </div>
          </>
        )}
      </aside>
    </div>
  );
}
