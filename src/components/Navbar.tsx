import { Link } from "@tanstack/react-router";
import { Menu, ShoppingBag } from "lucide-react";
import { useEffect, useState } from "react";
import brandWordmark from "@/assets/brand-wordmark.png";
import { MobileMenu } from "./MobileMenu";

export function Navbar({ bagCount, onOpenBag }: { bagCount: number; onOpenBag: () => void }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 48);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <>
      <header
        className={`sticky top-0 z-40 border-b border-white/15 text-background backdrop-blur-xl transition-all duration-300 ${
          scrolled ? "h-14 bg-field/95" : "h-[72px] bg-field"
        }`}
      >
        <div className="grid h-full grid-cols-3 items-center px-5 md:px-10">
          <div className="flex items-center gap-8">
            <button
              onClick={() => setMenuOpen(true)}
              className="-ml-1 p-1 text-white md:hidden"
              aria-label="Open menu"
              aria-expanded={menuOpen}
            >
              <Menu className="h-5 w-5" strokeWidth={1.5} />
            </button>
            <nav
              aria-label="Main navigation"
              className="hidden items-center gap-7 eyebrow text-white/70 md:flex"
            >
              <Link to="/" className="transition-colors hover:text-white">
                Home
              </Link>
              <Link to="/shop" className="transition-colors hover:text-white">
                Shop
              </Link>
            </nav>
          </div>

          <Link to="/" aria-label="We Run Nothing home" className="justify-self-center">
            <img
              src={brandWordmark}
              alt="We Run Nothing"
              className="block w-[122px] md:w-[154px]"
            />
          </Link>

          <div className="flex items-center justify-end">
            <button
              onClick={onOpenBag}
              className="inline-flex items-center gap-2 eyebrow text-white transition-opacity hover:opacity-65"
              aria-label={`Open bag, ${bagCount} ${bagCount === 1 ? "item" : "items"}`}
            >
              <ShoppingBag className="h-[18px] w-[18px]" strokeWidth={1.4} />
              <span className="hidden sm:inline">Bag</span>
              <span className="tabular-nums">({bagCount})</span>
            </button>
          </div>
        </div>
      </header>
      <MobileMenu open={menuOpen} onClose={() => setMenuOpen(false)} />
    </>
  );
}
