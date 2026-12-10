import type { ReactNode } from "react";
import type { ApiManager } from "@/shared/lib/api";

export type ApiProviderProps = {
  children: ReactNode;
  manager?: ApiManager;
};
