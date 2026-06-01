import { Link } from "@tanstack/react-router";

const columns = [
  {
    title: "Shop",
    links: [
      { label: "New Arrivals", to: "/shop" },
      { label: "Tops", to: "/shop" },
      { label: "Bottoms", to: "/shop" },
      { label: "Outerwear", to: "/shop" },
      { label: "Archive", to: "/shop" },
    ],
  },
  {
    title: "Help",
    links: [
      { label: "Shipping", to: "/info" },
      { label: "Returns", to: "/info" },
      { label: "Size Guide", to: "/info" },
      { label: "Care", to: "/info" },
      { label: "Contact", to: "/info" },
    ],
  },
  {
    title: "House",
    links: [
      { label: "About", to: "/about" },
      { label: "Journal", to: "/about" },
      { label: "Stockists", to: "/info" },
      { label: "Press", to: "/info" },
    ],
  },
];

export function Footer() {
  return (
    <footer className="mt-32 border-t border-border bg-background">
      <div className="px-5 md:px-10 py-16 md:py-20">
        <div className="grid grid-cols-2 md:grid-cols-12 gap-10">
          <div className="col-span-2 md:col-span-5">
            <p className="display text-[clamp(3rem,9vw,7rem)] leading-[0.85]">13 · ١٣</p>
            <p className="mt-4 text-sm text-muted-foreground max-w-xs">
              Heavyweight essentials, washed and built to outlast the season.
            </p>
          </div>
          {columns.map((col) => (
            <div key={col.title} className="md:col-span-2 space-y-3">
              <p className="eyebrow text-muted-foreground">{col.title}</p>
              <ul className="space-y-2 text-sm">
                {col.links.map((l) => (
                  <li key={l.label}>
                    <Link to={l.to} className="hover:opacity-60 transition-opacity">
                      {l.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <div className="mt-16 pt-6 border-t border-border flex flex-col md:flex-row gap-3 justify-between text-xs text-muted-foreground">
          <p>© {new Date().getFullYear()} 13 Studios — All rights reserved.</p>
          <p>Privacy · Terms · Cookies</p>
        </div>
      </div>
    </footer>
  );
}
