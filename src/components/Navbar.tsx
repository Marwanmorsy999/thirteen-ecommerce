import { Link } from "@tanstack/react-router";
import { Search, ShoppingBag, Menu } from "lucide-react";
import { useCart } from "@/lib/cart";
import { useState, useEffect } from "react";
import { MobileMenu } from "./MobileMenu";

export function Navbar() {
  const { open, count } = useCart();
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 50);
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <>
      <header
        className={`sticky top-0 z-40 border-b transition-all duration-300 ${
          scrolled
            ? "bg-background/95 backdrop-blur-xl border-border/60 h-11 md:h-12"
            : "bg-background/80 backdrop-blur-xl border-border/60 h-14 md:h-16"
        }`}
      >
        <div className={`grid grid-cols-3 items-center px-5 md:px-10 h-full transition-all duration-300`}>
          <div className="flex items-center gap-6">
            <button
              onClick={() => setMenuOpen(true)}
              className="md:hidden -ml-1 p-1"
              aria-label="Open menu"
            >
              <Menu className="w-5 h-5" strokeWidth={1.5} />
            </button>
            <nav className="hidden md:flex items-center gap-7 eyebrow text-foreground/80">
              <Link to="/shop" className="hover:text-foreground transition-colors">Shop</Link>
              <Link to="/about" className="hover:text-foreground transition-colors">Journal</Link>
		<Link to="/lookbook" className="hover:text-foreground transition-colors">Lookbook</Link>
		<Link to="/info" className="hover:text-foreground transition-colors">Info</Link>
            </nav>
          </div>
          <Link
            to="/"
            className={`display text-center tracking-tight transition-all duration-300 ${
              scrolled ? "text-xl md:text-2xl" : "text-2xl md:text-[28px]"
            }`}
            aria-label="13 — home"
          >
            13
          </Link>
          <div className="flex items-center justify-end gap-5 eyebrow">
            <button aria-label="Search" className="hidden md:inline-flex">
              <Search className="w-[18px] h-[18px]" strokeWidth={1.4} />
            </button>
            <Link to="/about" className="hidden md:inline-flex hover:opacity-70">
              Account
            </Link>
            <button
              onClick={open}
              className="inline-flex items-center gap-1.5 hover:opacity-70"
              aria-label="Open cart"
            >
              <ShoppingBag className="w-[18px] h-[18px]" strokeWidth={1.4} />
              <span className="tabular-nums">({count})</span>
            </button>
          </div>
        </div>
      </header>
      <MobileMenu open={menuOpen} onClose={() => setMenuOpen(false)} />
    </>
  );
}
