import fieldCamoImage from "@/assets/campaign-red-wall.webp";
import stoneCamoImage from "@/assets/campaign-blue-camo.webp";
import collectionImage from "@/assets/camo-pants-flatlay.webp";

export type Product = {
  slug: string;
  name: string;
  colorway: string;
  image: string;
  swatch: string;
  edition: string;
  featured?: boolean;
};

export const collectionPhoto = collectionImage;

export const products: Product[] = [
  {
    slug: "field-camo-trouser",
    name: "Field camo trouser",
    colorway: "Olive · mixed camo",
    image: fieldCamoImage,
    swatch: "#74745d",
    edition: "01",
    featured: true,
  },
  {
    slug: "stone-camo-trouser",
    name: "Stone camo trouser",
    colorway: "Slate · light camo",
    image: stoneCamoImage,
    swatch: "#aeb8b7",
    edition: "02",
    featured: true,
  },
];
