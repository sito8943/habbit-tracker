import { QueryClientProvider } from "@tanstack/react-query";
import { useState } from "react";
import { createQueryClient, ThemeProvider } from "@sito/app-core/react";
import { AccountProvider } from "@/features/auth/providers/AccountProvider";
import { CategoriesProvider } from "@/features/categories/providers/Categories";
import { WeekStartProvider } from "@/features/settings/providers/WeekStart";
import { HabitsProvider } from "@/features/habits/providers/Habits";
import { ApiProvider } from "./Api";
import { SidebarProvider } from "./Sidebar";
import { THEME_STORAGE_KEY } from "./constants";
import type { AppProvidersProps } from "./types";

export const AppProviders = ({
  children,
  apiManager,
  initialAccount,
  queryClient,
}: AppProvidersProps) => {
  const [resolvedQueryClient] = useState(() => queryClient ?? createQueryClient());

  return (
    <ThemeProvider storageKey={THEME_STORAGE_KEY} attribute="data-theme">
      <QueryClientProvider client={resolvedQueryClient}>
        <ApiProvider manager={apiManager}>
          <AccountProvider initialAccount={initialAccount}>
            <WeekStartProvider>
              <HabitsProvider>
                <CategoriesProvider>
                  <SidebarProvider>{children}</SidebarProvider>
                </CategoriesProvider>
              </HabitsProvider>
            </WeekStartProvider>
          </AccountProvider>
        </ApiProvider>
      </QueryClientProvider>
    </ThemeProvider>
  );
};
