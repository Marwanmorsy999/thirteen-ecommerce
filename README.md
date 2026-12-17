# Storefront starter

A clean, unbranded storefront shell with two routes: Home (`/`) and Shop (`/shop`). The existing editorial layout, restrained palette, typography, responsive navigation, and bag drawer remain in place; previous identity, catalog content, media, and integrations have been removed.

## Local development

```bash
npm install
npm run dev
```

Open the URL printed by Vite. To create a production build:

```bash
npm run build
```

Other checks:

```bash
npm run type-check
npm run lint
```

## Add a catalog

The Shop page starts empty by design. Add products to `src/lib/products.ts`; the shared product card accepts a name, optional price, and optional image URL/import. Set `featured: true` to include a product in the Home page feature area.

No logo, product photos, sound files, customer data, or brand copy are included. Add new brand assets and copy only when ready.

## Project layout

```text
src/
├── components/       # Navigation, footer, bag drawer, product card, UI primitives
├── lib/products.ts   # Empty, brand-neutral product catalog
├── routes/
│   ├── __root.tsx    # Shared layout and 404 fallback
│   ├── index.tsx     # Home
│   └── shop.tsx      # Shop
├── main.tsx
└── styles.css
index.html
```

TanStack Router generates the route tree from the files in `src/routes/` during development and builds.
