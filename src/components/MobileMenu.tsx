import { Link } from "@tanstack/react-router";
import { X } from "lucide-react";
import { useEffect } from "react";

export function MobileMenu({ open, onClose }: { open: boolean; onClose: () => void }) {
  useEffect(() => {
    if (open) document.body.style.overflow = "hidden";
    else document.body.style.overflow = "";
    return () => { document.body.style.overflow = ""; };
  }, [open]);

  return (
    <div
      className={`fixed inset-0 z-50 md:hidden transition-opacity duration-500 ${
        open ? "opacity-100 pointer-events-auto" : "opacity-0 pointer-events-none"
      }`}
    >
      <div
        className="absolute inset-0 bg-foreground/30 backdrop-blur-sm"
        onClick={onClose}
      />
      <aside
        className={`absolute left-0 top-0 bottom-0 w-[88%] max-w-sm bg-background border-r border-border flex flex-col transition-transform duration-500 ease-[cubic-bezier(.2,.7,.2,1)] ${
          open ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex items-center justify-between px-6 h-14 border-b border-border">
          <span className="display text-xl">13</span>
          <button onClick={onClose} aria-label="Close menu">
            <X className="w-5 h-5" strokeWidth={1.4} />
          </button>
        </div>
        <nav className="flex flex-col px-6 py-8 gap-1">
          {[
            { to: "/shop", label: "Shop the Drop" },
            { to: "/lookbook", label: "Lookbook" },
            { to: "/about", label: "Journal" },
            { to: "/about", label: "About 13" },
            { to: "/info", label: "Info" },
          ].map((l, i) => (
            <Link
              key={i}
              to={l.to}
              onClick={onClose}
              className="display text-[28px] py-2.5 border-b border-border/50"
            >
              {l.label}
            </Link>
          ))}
        </nav>
        <div className="mt-auto px-6 py-6 eyebrow text-muted-foreground flex gap-4">
  <Link to="/account" onClick={onClose} className="hover:opacity-70">Account</Link>
  <span>·</span>
  <span>Search</span>
  <span>·</span>
  <span>Contact</span>
</div>
      </aside>
    </div>
  );
}