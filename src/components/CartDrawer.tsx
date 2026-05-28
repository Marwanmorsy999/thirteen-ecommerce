import { X, Minus, Plus } from "lucide-react";
import { useEffect, useRef } from "react";
import { useCart } from "@/lib/cart";
import { Link } from "@tanstack/react-router";

export function CartDrawer() {
  const { isOpen, close, items, remove, updateQty, subtotal } = useCart();
  const closeRef = useRef<HTMLButtonElement>(null);
  const drawerRef = useRef<HTMLElement>(null);

  // Lock scroll when open
  useEffect(() => {
    document.body.style.overflow = isOpen ? "hidden" : "";
    return () => { document.body.style.overflow = ""; };
  }, [isOpen]);

  // Focus the close button when drawer opens
  useEffect(() => {
    if (isOpen) {
      const t = setTimeout(() => closeRef.current?.focus(), 50);
      return () => clearTimeout(t);
    }
  }, [isOpen]);

  // Dismiss on Escape
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && isOpen) close();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [isOpen, close]);

  // Trap focus inside drawer
  useEffect(() => {
    if (!isOpen) return;
    const drawer = drawerRef.current;
    if (!drawer) return;
    const focusable = () =>
      Array.from(
        drawer.querySelectorAll<HTMLElement>(
          'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
        )
      ).filter((el) => !el.hasAttribute("disabled"));

    const onTab = (e: KeyboardEvent) => {
      if (e.key !== "Tab") return;
      const els = focusable();
      if (!els.length) return;
      const first = els[0];
      const last = els[els.length - 1];
      if (e.shiftKey) {
        if (document.activeElement === first) { e.preventDefault(); last.focus(); }
      } else {
        if (document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    };
    document.addEventListener("keydown", onTab);
    return () => document.removeEventListener("keydown", onTab);
  }, [isOpen]);

  return (
    <div
      role="presentation"
      className={`fixed inset-0 z-50 transition-opacity duration-500 ${
        isOpen ? "opacity-100 pointer-events-auto" : "opacity-0 pointer-events-none"
      }`}
    >
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-foreground/30 backdrop-blur-sm"
        onClick={close}
        aria-hidden="true"
      />

      {/* Drawer */}
      <aside
        ref={drawerRef}
        role="dialog"
        aria-modal="true"
        aria-label="Shopping cart"
        className={`absolute right-0 top-0 bottom-0 w-full sm:w-[440px] bg-background border-l border-border flex flex-col transition-transform duration-500 ease-cart ${
          isOpen ? "translate-x-0" : "translate-x-full"
        }`}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 h-14 border-b border-border shrink-0">
          <span className="eyebrow">
            Cart{items.length > 0 && ` — ${items.length}`}
          </span>
          <button
            ref={closeRef}
            onClick={close}
            aria-label="Close cart"
            className="p-1 -mr-1 hover:opacity-60 transition-opacity"
          >
            <X className="w-5 h-5" strokeWidth={1.4} />
          </button>
        </div>

        {/* Items */}
        <div className="flex-1 overflow-y-auto">
          {items.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center px-8 text-center gap-4">
              <p className="display text-2xl">Your cart is quiet.</p>
              <p className="text-sm text-muted-foreground max-w-xs">
                Begin with an essential. Heavyweight, washed, built to outlast the season.
              </p>
              <Link
                to="/shop"
                onClick={close}
                className="mt-4 inline-flex items-center justify-center px-6 py-3 bg-foreground text-background eyebrow hover:opacity-90 transition-opacity"
              >
                Explore the collection
              </Link>
            </div>
          ) : (
            <ul aria-label="Cart items">
              {items.map((item) => (
                <li
                  key={item.product.slug + item.size}
                  className="flex gap-4 p-5 border-b border-border"
                >
                  {/* Thumbnail */}
                  <Link
                    to="/product/$slug"
                    params={{ slug: item.product.slug }}
                    onClick={close}
                    className="w-[72px] h-[88px] bg-muted overflow-hidden shrink-0 block hover:opacity-80 transition-opacity"
                    aria-label={`View ${item.product.name}`}
                  >
                    <img
                      src={item.product.images[0]}
                      alt={item.product.name}
                      className="w-full h-full object-cover"
                    />
                  </Link>

                  {/* Details */}
                  <div className="flex-1 flex flex-col min-w-0">
                    <div className="flex justify-between gap-3">
                      <div className="min-w-0">
                        <p className="text-sm truncate">{item.product.name}</p>
                        <p className="text-xs text-muted-foreground mt-0.5">
                          {item.product.color} · {item.size}
                        </p>
                      </div>
                      <p className="text-sm tabular-nums shrink-0">
                        {(item.product.price * item.qty).toLocaleString()} EGP
                      </p>
                    </div>

                    {/* Qty + Remove */}
                    <div className="mt-auto flex items-center justify-between pt-3">
                      <div
                        className="flex items-center border border-border"
                        role="group"
                        aria-label={`Quantity for ${item.product.name} size ${item.size}`}
                      >
                        <button
                          onClick={() => updateQty(item.product.slug, item.size, item.qty - 1)}
                          aria-label="Decrease quantity"
                          className="w-8 h-8 flex items-center justify-center hover:bg-muted transition-colors"
                        >
                          <Minus className="w-3 h-3" strokeWidth={1.5} />
                        </button>
                        <span
                          className="w-8 h-8 flex items-center justify-center text-xs tabular-nums"
                          aria-live="polite"
                          aria-label={`Quantity: ${item.qty}`}
                        >
                          {item.qty}
                        </span>
                        <button
                          onClick={() => updateQty(item.product.slug, item.size, item.qty + 1)}
                          aria-label="Increase quantity"
                          className="w-8 h-8 flex items-center justify-center hover:bg-muted transition-colors"
                        >
                          <Plus className="w-3 h-3" strokeWidth={1.5} />
                        </button>
                      </div>
                      <button
                        onClick={() => remove(item.product.slug, item.size)}
                        className="eyebrow text-[10px] text-muted-foreground underline underline-offset-4 hover:text-foreground hover:opacity-100 transition-colors"
                        aria-label={`Remove ${item.product.name} size ${item.size}`}
                      >
                        Remove
                      </button>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Footer */}
        {items.length > 0 && (
          <div className="border-t border-border p-6 space-y-4 shrink-0">
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Subtotal</span>
              <span className="tabular-nums font-medium">{subtotal.toLocaleString()} EGP</span>
            </div>
            <p className="text-xs text-muted-foreground leading-relaxed">
              Taxes and shipping calculated at checkout.
            </p>
            <button
              className="w-full bg-foreground text-background py-4 eyebrow hover:opacity-90 transition-opacity flex items-center justify-center gap-2"
              onClick={() => {
                const lines = items
                  .map((i) => `— ${i.product.name}, ${i.product.color}, Size ${i.size} × ${i.qty}`)
                  .join("\n");
                const message = `Hi, I'd like to order:\n${lines}\n\nTotal: ${subtotal.toLocaleString()} EGP`;
                const url = `https://wa.me/201551331420?text=${encodeURIComponent(message)}`;
                window.open(url, "_blank");
              }}
            >
              <svg viewBox="0 0 24 24" className="w-4 h-4 fill-current shrink-0" aria-hidden="true"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347z"/><path d="M12 0C5.373 0 0 5.373 0 12c0 2.127.558 4.126 1.534 5.857L.057 23.428a.75.75 0 00.916.916l5.57-1.477A11.943 11.943 0 0012 24c6.627 0 12-5.373 12-12S18.627 0 12 0zm0 22c-1.907 0-3.699-.5-5.254-1.375l-.376-.214-3.892 1.032 1.032-3.892-.214-.376A9.943 9.943 0 012 12C2 6.477 6.477 2 12 2s10 4.477 10 10-4.477 10-10 10z"/></svg>
              Order on WhatsApp
            </button>
          </div>
        )}
      </aside>
    </div>
  );
}
