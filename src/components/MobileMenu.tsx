import { Link } from "@tanstack/react-router";
import { X } from "lucide-react";
import { useEffect } from "react";
import brandWordmark from "@/assets/brand-wordmark.png";

export function MobileMenu({ open, onClose }: { open: boolean; onClose: () => void }) {
  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, onClose]);

  return (
    <div
      className={`fixed inset-0 z-50 transition-opacity duration-500 md:hidden ${
        open ? "pointer-events-auto opacity-100" : "pointer-events-none opacity-0"
      }`}
      aria-hidden={!open}
    >
      <button
        className="absolute inset-0 h-full w-full bg-foreground/40 backdrop-blur-sm"
        onClick={onClose}
        aria-label="Close menu"
        tabIndex={open ? 0 : -1}
      />
      <aside
        className={`absolute bottom-0 left-0 top-0 flex w-[88%] max-w-sm flex-col border-r border-white/15 bg-field text-background transition-transform duration-500 ease-cart ${
          open ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex h-[72px] items-center justify-between border-b border-white/15 px-6">
          <span className="eyebrow text-[10px] text-white/60">Menu</span>
          <button onClick={onClose} aria-label="Close menu" tabIndex={open ? 0 : -1}>
            <X className="h-5 w-5" strokeWidth={1.4} />
          </button>
        </div>
        <nav aria-label="Main navigation" className="flex flex-col px-6 py-8">
          <Link
            to="/"
            onClick={onClose}
            tabIndex={open ? 0 : -1}
            className="display border-b border-white/15 py-3 text-3xl"
          >
            Home
          </Link>
          <Link
            to="/shop"
            onClick={onClose}
            tabIndex={open ? 0 : -1}
            className="display border-b border-white/15 py-3 text-3xl"
          >
            Shop
          </Link>
        </nav>
        <div className="mt-auto px-6 py-7">
          <img src={brandWordmark} alt="We Run Nothing" className="block w-[146px]" />
          <p className="mt-3 eyebrow text-[8px] text-white/45">Field edition / 001</p>
        </div>
      </aside>
    </div>
  );
}
