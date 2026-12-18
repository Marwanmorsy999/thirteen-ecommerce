import { useCallback, useMemo, useState, type ReactNode } from "react";
import type { Product } from "./products";
import { BagContext, type BagItem } from "./bag-context";

export function BagProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<BagItem[]>([]);
  const [isOpen, setIsOpen] = useState(false);

  const open = useCallback(() => setIsOpen(true), []);
  const close = useCallback(() => setIsOpen(false), []);

  const add = useCallback((product: Product) => {
    setItems((current) => {
      const existing = current.find((item) => item.product.slug === product.slug);
      if (existing) {
        return current.map((item) =>
          item.product.slug === product.slug
            ? { ...item, product, quantity: item.quantity + 1 }
            : item
        );
      }
      return [...current, { product, quantity: 1 }];
    });
    setIsOpen(true);
  }, []);

  const remove = useCallback((slug: string) => {
    setItems((current) => current.filter((item) => item.product.slug !== slug));
  }, []);

  const clear = useCallback(() => setItems([]), []);

  const setQuantity = useCallback((slug: string, quantity: number) => {
    if (quantity <= 0) {
      setItems((current) => current.filter((item) => item.product.slug !== slug));
      return;
    }
    setItems((current) =>
      current.map((item) => (item.product.slug === slug ? { ...item, quantity } : item))
    );
  }, []);

  const count = items.reduce((total, item) => total + item.quantity, 0);

  const value = useMemo(
    () => ({ items, count, isOpen, open, close, add, remove, setQuantity, clear }),
    [items, count, isOpen, open, close, add, remove, setQuantity, clear]
  );

  return <BagContext.Provider value={value}>{children}</BagContext.Provider>;
}
