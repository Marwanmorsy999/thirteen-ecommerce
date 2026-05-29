import shortsGrey from "@/assets/shorts-grey.jpg";
import shortsCamo from "@/assets/shorts-camo.jpg";

export type Product = {
  slug: string;
  name: string;
  category: string;
  price: number;
  color: string;
  images: string[];
  fabric: string;
  description: string;
  stock: number;
  featured?: boolean;
};

export const products: Product[] = [
  {
    slug: "heavyweight-jort-heather-grey",
    name: "Heavyweight Jort",
    category: "Bottoms",
    price: 650,
    color: "Heather Grey",
    images: [shortsGrey],
    fabric: "460 GSM heavyweight loopback cotton",
    description:
      "A long, relaxed sweat short cut just below the knee with a raw-edge hem. Drawcord waist, deep side pockets, garment-washed for a soft, lived-in hand. One size fits all.",
    stock: 20,
    featured: true,
  },
  {
    slug: "heavyweight-jort-field-camo",
    name: "Heavyweight Jort",
    category: "Bottoms",
    price: 650,
    color: "Field Camo",
    images: [shortsCamo],
    fabric: "460 GSM heavyweight loopback cotton",
    description:
      "The Heavyweight Jort in a low-saturation field camo print. Long, relaxed leg, raw-edge hem, drawcord waist. Made to be broken-in from day one. One size fits all.",
    stock: 20,
    featured: true,
  },
];

export const getProduct = (slug: string) => products.find((p) => p.slug === slug);
