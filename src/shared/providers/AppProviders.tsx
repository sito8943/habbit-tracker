import { QueryClientProvider } from "@tanstack/react-query";
import { useState } from "react";
import { createQueryClient } from "../lib/query/queryClient";
import { AccountProvider } from "../../features/auth/providers/AccountProvider";
import { HabitsProvider } from "../../features/habits/providers/Habits";
import { ApiProvider } from "./Api";
import { SupabaseProvider } from "./Supabase";
import { SyncCodeProvider } from "../../features/sync/providers/SyncCode";
import type { AppProvidersProps } from "./types";

export const AppProviders = ({
  children,
  manager,
  apiManager,
  initialAccount,
  queryClient,
}: AppProvidersProps) => {
  const [resolvedQueryClient] = useState(() => queryClient ?? createQueryClient());

  return (
    <QueryClientProvider client={resolvedQueryClient}>
      <ApiProvider manager={apiManager}>
        <AccountProvider initialAccount={initialAccount}>
          <SupabaseProvider manager={manager}>
            <SyncCodeProvider>
              <HabitsProvider>{children}</HabitsProvider>
            </SyncCodeProvider>
          </SupabaseProvider>
        </AccountProvider>
      </ApiProvider>
    </QueryClientProvider>
  );
};
