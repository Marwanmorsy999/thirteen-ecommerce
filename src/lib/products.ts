export type Product = {
  slug: string;
  name: string;
  price?: string;
  image?: string;
  featured?: boolean;
};

// Add the new catalog here when the storefront is ready to launch.
export const products: Product[] = [];
