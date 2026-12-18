import fieldCamoImage from "@/assets/campaign-red-wall.webp";
import stoneCamoImage from "@/assets/campaign-blue-camo.webp";
import collectionImage from "@/assets/camo-pants-flatlay.webp";

export type Product = {
  id?: string;
  slug: string;
  name: string;
  colorway: string;
  description: string;
  price: number | null;
  currency: string;
  stock: number;
  image: string;
  images: string[];
  swatch: string;
  edition: string;
  featured: boolean;
  published: boolean;
};

export const collectionPhoto = collectionImage;

// Visual-only fallback until a Supabase catalog has been connected and populated.
export const demoProducts: Product[] = [
  {
    slug: "field-camo-trouser",
    name: "Field camo trouser",
    colorway: "Olive · mixed camo",
    description: "",
    price: null,
    currency: "",
    stock: 0,
    image: fieldCamoImage,
    images: [fieldCamoImage],
    swatch: "#74745d",
    edition: "01",
    featured: true,
    published: true,
  },
  {
    slug: "stone-camo-trouser",
    name: "Stone camo trouser",
    colorway: "Slate · light camo",
    description: "",
    price: null,
    currency: "",
    stock: 0,
    image: stoneCamoImage,
    images: [stoneCamoImage],
    swatch: "#aeb8b7",
    edition: "02",
    featured: true,
    published: true,
  },
];
