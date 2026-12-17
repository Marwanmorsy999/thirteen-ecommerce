import { useContext } from "react";
import { BagContext } from "./bag-context";

export function useBag() {
  const context = useContext(BagContext);
  if (!context) throw new Error("useBag must be used inside BagProvider");
  return context;
}
