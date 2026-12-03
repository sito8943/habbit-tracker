import type { QueryClient } from "@tanstack/react-query";
import type { ReactNode } from "react";
import type { Account } from "../../features/auth/models";
import type { ApiManager } from "../lib/api";
import type { SupabaseManagerLike } from "../lib/supabase/manager.types";

export type AppProvidersProps = {
  children: ReactNode;
  manager?: SupabaseManagerLike;
  apiManager?: ApiManager;
  /** Skips session restore and starts with this account (tests) */
  initialAccount?: Account;
  queryClient?: QueryClient;
};
