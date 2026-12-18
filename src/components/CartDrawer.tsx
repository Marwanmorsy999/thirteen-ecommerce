import { Link } from "@tanstack/react-router";
import { Minus, Plus, X } from "lucide-react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { BagItem } from "@/lib/bag-context";
import { CheckoutForm, type CreatedOrder } from "@/components/CheckoutForm";
import { isSupabaseConfigured } from "@/lib/supabase";

export function CartDrawer({
  open,
  onClose,
  items,
  onRemove,
  onQuantityChange,
  onClear,
}: {
  open: boolean;
  onClose: () => void;
  items: BagItem[];
  onRemove: (slug: string) => void;
  onQuantityChange: (slug: string, quantity: number) => void;
  onClear: () => void;
}) {
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const drawerRef = useRef<HTMLElement>(null);
  const count = items.reduce((total, item) => total + item.quantity, 0);
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [confirmation, setConfirmation] = useState<CreatedOrder | null>(null);
  const sameCurrency = useMemo(
    () => new Set(items.map(({ product }) => product.currency)).size <= 1,
    [items]
  );
  const subtotal = useMemo(
    () =>
      items.every(({ product }) => typeof product.price === "number")
        ? items.reduce((total, { product, quantity }) => total + (product.price || 0) * quantity, 0)
        : null,
    [items]
  );
  const purchasable =
    items.length > 0 &&
    isSupabaseConfigured &&
    sameCurrency &&
    items.every(({ product, quantity }) =>
      Boolean(
        product.id &&
        product.price &&
        quantity <= 10 &&
        product.stock >= quantity &&
        product.published
      )
    );
  const closeDrawer = useCallback(() => {
    setCheckoutOpen(false);
    setConfirmation(null);
    onClose();
  }, [onClose]);

  useEffect(() => {
    if (!open) return;

    const previousOverflow = document.body.style.overflow;
    const previousFocus = document.activeElement as HTMLElement | null;
    document.body.style.overflow = "hidden";
    closeButtonRef.current?.focus();

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        closeDrawer();
        return;
      }
      if (event.key !== "Tab" || !drawerRef.current) return;

      const focusable = Array.from(
        drawerRef.current.querySelectorAll<HTMLElement>(
          'button:not([tabindex="-1"]), a[href]:not([tabindex="-1"]), input:not([tabindex="-1"]), select:not([tabindex="-1"]), textarea:not([tabindex="-1"])'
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
  }, [open, closeDrawer]);

  const handleSuccess = (order: CreatedOrder) => {
    setConfirmation(order);
    setCheckoutOpen(false);
    onClear();
  };

  const dismissConfirmation = closeDrawer;

  return (
    <div
      className={`fixed inset-0 z-50 transition-opacity duration-500 ${
        open ? "pointer-events-auto opacity-100" : "pointer-events-none opacity-0"
      }`}
      aria-hidden={!open}
    >
      <button
        className="absolute inset-0 h-full w-full bg-foreground/40 backdrop-blur-sm"
        onClick={closeDrawer}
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
            {confirmation ? "Order confirmed" : checkoutOpen ? "Checkout" : "Your bag"}
            {!confirmation && !checkoutOpen && (
              <span className="text-muted-foreground"> ({count})</span>
            )}
          </h2>
          <button
            ref={closeButtonRef}
            onClick={closeDrawer}
            aria-label="Close bag"
            tabIndex={open ? 0 : -1}
            className="-mr-1 p-1 transition-opacity hover:opacity-60"
          >
            <X className="h-5 w-5" strokeWidth={1.4} />
          </button>
        </div>

        {confirmation ? (
          <div className="flex flex-1 flex-col items-center justify-center px-8 text-center">
            <span className="grid h-14 w-14 place-items-center rounded-full border border-field text-2xl text-field">
              ✓
            </span>
            <p className="eyebrow mt-6 text-[10px] text-muted-foreground">
              Order / {confirmation.order_number}
            </p>
            <h3 className="display mt-3 text-3xl">You're on the list.</h3>
            <p className="mt-3 max-w-xs text-sm leading-relaxed text-muted-foreground">
              Your order is in. The team will call to confirm delivery details and cash-on-delivery
              payment.
            </p>
            <p className="mt-5 text-sm tabular-nums">
              Order total: {money(confirmation.subtotal, confirmation.currency)}
            </p>
            <button
              onClick={dismissConfirmation}
              className="mt-8 bg-foreground px-6 py-3 eyebrow text-[9px] text-background hover:opacity-80"
            >
              Back to store
            </button>
          </div>
        ) : checkoutOpen ? (
          <CheckoutForm
            items={items}
            onBack={() => setCheckoutOpen(false)}
            onSuccess={handleSuccess}
          />
        ) : items.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-5 px-8 text-center">
            <p className="display text-3xl">Nothing in the bag.</p>
            <p className="max-w-xs text-sm leading-relaxed text-muted-foreground">
              Explore the collection and find your way into the field edit.
            </p>
            <Link
              to="/shop"
              onClick={closeDrawer}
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
                          <p className="mt-1 text-xs tabular-nums">
                            {product.price
                              ? money(product.price, product.currency)
                              : "Price not set"}
                          </p>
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
                          disabled={Boolean(product.id && quantity >= Math.min(product.stock, 10))}
                          aria-label={`Increase ${product.name} quantity`}
                          tabIndex={open ? 0 : -1}
                          className="grid h-7 w-7 place-items-center border border-border disabled:cursor-not-allowed disabled:opacity-40"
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
              <div className="flex items-center justify-between text-sm">
                <span>{sameCurrency ? "Subtotal" : "Items in multiple currencies"}</span>
                <span className="tabular-nums">
                  {subtotal !== null && sameCurrency
                    ? money(subtotal, items[0].product.currency)
                    : "Calculated at checkout"}
                </span>
              </div>
              <p className="mt-2 text-[10px] leading-relaxed text-muted-foreground">
                Cash on delivery. Delivery fees are not included and will be confirmed by the team.
              </p>
              {isSupabaseConfigured ? (
                <button
                  onClick={() => setCheckoutOpen(true)}
                  disabled={!purchasable}
                  className="mt-4 flex w-full items-center justify-center bg-foreground py-4 eyebrow text-[9px] text-background transition-opacity hover:opacity-80 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  {!sameCurrency
                    ? "Choose a single currency"
                    : !items.every(({ product }) => product.price)
                      ? "Product setup incomplete"
                      : !items.every(({ quantity }) => quantity <= 10)
                        ? "Order limit is 10 per product"
                        : !items.every(({ product, quantity }) => product.stock >= quantity)
                          ? "Stock changed — edit quantities"
                          : "Continue to checkout"}
                </button>
              ) : (
                <div className="mt-4 border border-clay/30 bg-clay/5 px-4 py-3">
                  <p className="text-xs font-medium">Checkout setup required</p>
                  <p className="mt-1 text-[10px] leading-relaxed text-muted-foreground">
                    Connect Supabase and publish products before customers can place orders.
                  </p>
                  <Link
                    to="/admin"
                    onClick={closeDrawer}
                    className="mt-2 inline-block text-[10px] uppercase tracking-wider text-clay underline"
                  >
                    Admin setup
                  </Link>
                </div>
              )}
              <Link
                to="/shop"
                onClick={closeDrawer}
                tabIndex={open ? 0 : -1}
                className="mt-4 flex w-full items-center justify-center border border-border py-3 eyebrow text-[9px] transition-colors hover:bg-secondary"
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
