import { QueryClientProvider } from "@tanstack/react-query";
import { useState } from "react";
import { createQueryClient } from "../lib/query/queryClient";
import { AccountProvider } from "../../features/auth/providers/AccountProvider";
import { HabitsProvider } from "../../features/habits/providers/Habits";
import { ApiProvider } from "./Api";
import { SidebarProvider } from "./Sidebar";
import { ThemeProvider } from "./Theme";
import type { AppProvidersProps } from "./types";

export const AppProviders = ({
  children,
  apiManager,
  initialAccount,
  queryClient,
}: AppProvidersProps) => {
  const [resolvedQueryClient] = useState(() => queryClient ?? createQueryClient());

  return (
    <ThemeProvider>
      <QueryClientProvider client={resolvedQueryClient}>
        <ApiProvider manager={apiManager}>
          <AccountProvider initialAccount={initialAccount}>
            <HabitsProvider>
              <SidebarProvider>{children}</SidebarProvider>
            </HabitsProvider>
          </AccountProvider>
        </ApiProvider>
      </QueryClientProvider>
    </ThemeProvider>
  );
};
