import { createContext, useContext } from "react";
import type { CategoriesContextType } from "./types";

export const CategoriesContext = createContext<CategoriesContextType | null>(null);

export const useCategoriesContext = (): CategoriesContextType => {
  const context = useContext(CategoriesContext);

  if (!context) {
    throw new Error("useCategoriesContext must be used within a CategoriesProvider");
  }

  return context;
};
