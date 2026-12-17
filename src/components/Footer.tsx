import { Link } from "@tanstack/react-router";

export function Footer() {
  return (
    <footer className="border-t border-border bg-background">
      <div className="flex items-center justify-between px-5 py-8 md:px-10">
        <nav aria-label="Footer navigation" className="flex gap-6 eyebrow text-muted-foreground">
          <Link to="/" className="transition-colors hover:text-foreground">
            Home
          </Link>
          <Link to="/shop" className="transition-colors hover:text-foreground">
            Shop
          </Link>
        </nav>
      </div>
    </footer>
  );
}
