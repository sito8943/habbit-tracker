import { useContext } from "react";
import type { ApiManager } from "@/shared/lib/api";
import { ApiContext } from "./ApiContext";

export const useApiManager = (): ApiManager => {
  const context = useContext(ApiContext);

  if (!context) {
    throw new Error("useApiManager must be used within an ApiProvider");
  }

  return context;
};
