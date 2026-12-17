# We Run Nothing — Field Edition

An image-led, two-page storefront for the supplied camouflage-trouser campaign: Home (`/`) and Shop (`/shop`). The brand wordmark supplied by the user is used in the navigation, mobile menu, and footer. Campaign imagery is optimized as WebP; the white wordmark is kept transparent for dark backgrounds.

## Local development

```bash
npm install
npm run dev
```

Open the URL printed by Vite. To create a production build:

```bash
npm run build
```

Checks:

```bash
npm run type-check
npm run lint
```

## Catalog and bag

The sample catalog lives in `src/lib/products.ts` and uses the two supplied model photos for its colorways. Product prices and checkout are not configured yet; add confirmed pricing and store details before enabling checkout.

The bag supports adding, removing, and changing quantities in the current session. It is not connected to a payment provider.

## Project layout

```text
src/
├── assets/            # Brand wordmark and optimized campaign/product photos
├── components/        # Navigation, footer, bag drawer, product cards, UI primitives
├── lib/
│   ├── bag.tsx        # Session-only bag state
│   └── products.ts    # Two colorways and collection image
├── routes/
│   ├── __root.tsx     # Shared shell and 404 fallback
│   ├── index.tsx      # Home
│   └── shop.tsx       # Shop
├── main.tsx
└── styles.css
index.html
```

TanStack Router generates the route tree from the files in `src/routes/` during development and builds.
