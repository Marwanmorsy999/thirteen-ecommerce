import { createContext } from "react";
import type { Product } from "./products";

export type BagItem = {
  product: Product;
  quantity: number;
};

export type BagContextValue = {
  items: BagItem[];
  count: number;
  isOpen: boolean;
  open: () => void;
  close: () => void;
  add: (product: Product) => void;
  remove: (slug: string) => void;
  setQuantity: (slug: string, quantity: number) => void;
  clear: () => void;
};

export const BagContext = createContext<BagContextValue | null>(null);
