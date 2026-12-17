import { Link } from "@tanstack/react-router";
import { ArrowUpRight } from "lucide-react";
import brandWordmark from "@/assets/brand-wordmark.png";

export function Footer() {
  return (
    <footer className="bg-field text-background">
      <div className="grid gap-12 px-5 py-12 md:grid-cols-2 md:items-end md:px-10 md:py-16">
        <div>
          <p className="eyebrow text-[10px] text-white/55">Field edition&nbsp; / &nbsp;001</p>
          <img
            src={brandWordmark}
            alt="We Run Nothing"
            className="mt-5 block w-[min(220px,62vw)]"
          />
        </div>
        <div className="flex flex-col gap-10 md:items-end">
          <nav
            aria-label="Footer navigation"
            className="flex gap-7 eyebrow text-[10px] text-white/75"
          >
            <Link to="/" className="transition-colors hover:text-white">
              Home
            </Link>
            <Link to="/shop" className="transition-colors hover:text-white">
              Shop
            </Link>
          </nav>
          <p className="flex items-center gap-2 text-xs text-white/55">
            We run nothing
            <ArrowUpRight className="h-3.5 w-3.5" />
          </p>
        </div>
      </div>
      <div className="flex flex-col gap-2 border-t border-white/15 px-5 py-4 text-[10px] uppercase tracking-[0.16em] text-white/45 sm:flex-row sm:justify-between md:px-10">
        <span>© {new Date().getFullYear()} We Run Nothing</span>
        <span>Field edition / 001</span>
      </div>
    </footer>
  );
}
