import type { ReactNode } from "react";
import type { ApiManager } from "../../lib/api";

export type ApiProviderProps = {
  children: ReactNode;
  manager?: ApiManager;
};
