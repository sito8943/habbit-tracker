import type { QueryClient } from "@tanstack/react-query";
import type { ReactNode } from "react";
import type { Account } from "../../features/auth/models";
import type { ApiManager } from "../lib/api";

export type AppProvidersProps = {
  children: ReactNode;
  apiManager?: ApiManager;
  /** Skips session restore and starts with this account (tests) */
  initialAccount?: Account;
  queryClient?: QueryClient;
};
