import { useState } from "react";
import { ApiManager } from "@/shared/lib/api";
import { ApiContext } from "./ApiContext";
import type { ApiProviderProps } from "./types";

export const ApiProvider = ({ children, manager }: ApiProviderProps) => {
  const [resolvedManager] = useState(() => manager ?? new ApiManager());

  return <ApiContext.Provider value={resolvedManager}>{children}</ApiContext.Provider>;
};
