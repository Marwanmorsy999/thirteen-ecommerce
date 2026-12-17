import { Link } from "@tanstack/react-router";
import { X } from "lucide-react";
import { useEffect, useRef } from "react";

export function CartDrawer({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const drawerRef = useRef<HTMLElement>(null);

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
          'button, a[href], [tabindex]:not([tabindex="-1"])',
        ),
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
        className="absolute inset-0 h-full w-full bg-foreground/30 backdrop-blur-sm"
        onClick={onClose}
        aria-label="Close bag"
        tabIndex={open ? 0 : -1}
      />
      <aside
        ref={drawerRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="bag-heading"
        className={`absolute bottom-0 right-0 top-0 flex w-full flex-col border-l border-border bg-background transition-transform duration-500 ease-cart sm:w-[440px] ${
          open ? "translate-x-0" : "translate-x-full"
        }`}
      >
        <div className="flex h-14 shrink-0 items-center justify-between border-b border-border px-6">
          <h2 id="bag-heading" className="eyebrow">
            Bag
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
        <div className="flex flex-1 flex-col items-center justify-center gap-5 px-8 text-center">
          <p className="display text-2xl">Your bag is empty.</p>
          <Link
            to="/shop"
            onClick={onClose}
            tabIndex={open ? 0 : -1}
            className="inline-flex bg-foreground px-6 py-3 eyebrow text-background transition-opacity hover:opacity-80"
          >
            Shop
          </Link>
        </div>
      </aside>
    </div>
  );
}
