import { Link } from "@tanstack/react-router";
import { Menu, ShoppingBag } from "lucide-react";
import { useEffect, useState } from "react";
import { MobileMenu } from "./MobileMenu";

export function Navbar({ onOpenBag }: { onOpenBag: () => void }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 50);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <>
      <header
        className={`sticky top-0 z-40 border-b border-border/60 backdrop-blur-xl transition-all duration-300 ${
          scrolled ? "h-11 bg-background/95 md:h-12" : "h-14 bg-background/80 md:h-16"
        }`}
      >
        <div className="grid h-full grid-cols-3 items-center px-5 transition-all duration-300 md:px-10">
          <div className="flex items-center gap-6">
            <button
              onClick={() => setMenuOpen(true)}
              className="-ml-1 p-1 md:hidden"
              aria-label="Open menu"
              aria-expanded={menuOpen}
            >
              <Menu className="h-5 w-5" strokeWidth={1.5} />
            </button>
            <nav
              aria-label="Main navigation"
              className="hidden items-center gap-7 eyebrow text-foreground/80 md:flex"
            >
              <Link to="/" className="transition-colors hover:text-foreground">
                Home
              </Link>
              <Link to="/shop" className="transition-colors hover:text-foreground">
                Shop
              </Link>
            </nav>
          </div>

          <div aria-hidden="true" />

          <div className="flex items-center justify-end">
            <button
              onClick={onOpenBag}
              className="inline-flex items-center gap-1.5 eyebrow transition-opacity hover:opacity-70"
              aria-label="Open shopping bag, 0 items"
            >
              <ShoppingBag className="h-[18px] w-[18px]" strokeWidth={1.4} />
              <span aria-hidden="true" className="tabular-nums">
                (0)
              </span>
            </button>
          </div>
        </div>
      </header>
      <MobileMenu open={menuOpen} onClose={() => setMenuOpen(false)} />
    </>
  );
}
