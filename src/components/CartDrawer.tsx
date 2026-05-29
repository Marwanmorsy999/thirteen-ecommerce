import { X, Minus, Plus } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useCart } from "@/lib/cart";
import { Link } from "@tanstack/react-router";
import { CheckoutForm } from "./CheckoutForm";

export function CartDrawer() {
  const { isOpen, close, items, remove, updateQty, subtotal, clear } = useCart();
  const closeRef = useRef<HTMLButtonElement>(null);
  const drawerRef = useRef<HTMLElement>(null);
  const [showCheckout, setShowCheckout] = useState(false);
  const [ordered, setOrdered] = useState(false);

  useEffect(() => {
    document.body.style.overflow = isOpen ? "hidden" : "";
    return () => { document.body.style.overflow = ""; };
  }, [isOpen]);

  useEffect(() => {
    if (isOpen) {
      const t = setTimeout(() => closeRef.current?.focus(), 50);
      return () => clearTimeout(t);
    }
  }, [isOpen]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && isOpen && !showCheckout) close();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [isOpen, close, showCheckout]);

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

  const handleOrderSuccess = () => {
    setShowCheckout(false);
    setOrdered(true);
    clear();
    setTimeout(() => {
      setOrdered(false);
      close();
    }, 3000);
  };

  return (
    <>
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
          className={`absolute right-0 top-0 bottom-0 w-full sm:w-[440px] bg-background border-l border-border flex flex-col transition-transform duration-500 ease-[cubic-bezier(.2,.7,.2,1)] ${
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
            {ordered ? (
              <div className="h-full flex flex-col items-center justify-center px-8 text-center gap-4">
                <p className="display text-3xl">Order placed.</p>
                <p className="text-sm text-muted-foreground max-w-xs">
                  Your order has been saved. Check WhatsApp to confirm with us.
                </p>
              </div>
            ) : items.length === 0 ? (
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
          {items.length > 0 && !ordered && (
            <div className="border-t border-border p-6 space-y-4 shrink-0">
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Subtotal</span>
                <span className="tabular-nums font-medium">{subtotal.toLocaleString()} EGP</span>
              </div>
              <p className="text-xs text-muted-foreground leading-relaxed">
                Shipping calculated at checkout.
              </p>
              <button
                className="w-full bg-foreground text-background py-4 eyebrow hover:opacity-90 transition-opacity"
                onClick={() => setShowCheckout(true)}
              >
                Checkout →
              </button>
            </div>
          )}
        </aside>
      </div>

      {/* Checkout form modal */}
      {showCheckout && (
        <CheckoutForm
          items={items}
          subtotal={subtotal}
          onClose={() => setShowCheckout(false)}
          onSuccess={handleOrderSuccess}
        />
      )}
    </>
  );
}
