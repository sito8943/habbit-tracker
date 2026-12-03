import { QueryClient } from "@tanstack/react-query";
import { render, type RenderOptions } from "@testing-library/react";
import type { ReactElement } from "react";
import type { Account } from "../features/auth/models";
import { AppProviders } from "../providers";
import type { ApiManager } from "../shared/lib/api";
import type { SupabaseManagerLike } from "../shared/lib/supabase/manager.types";

export const TEST_ACCOUNT: Account = {
  user: {
    id: 1,
    username: "tester",
    email: "tester@example.com",
    admin: false,
    emailConfirmed: true,
  },
};

export const createTestQueryClient = () =>
  new QueryClient({
    defaultOptions: {
      queries: {
        retry: false,
        gcTime: 0,
      },
      mutations: {
        retry: false,
      },
    },
  });

type RenderWithProvidersOptions = {
  manager: SupabaseManagerLike;
  apiManager?: ApiManager;
  /** Signed-in account by default; pass `{}` to render signed out */
  account?: Account;
  queryClient?: QueryClient;
  renderOptions?: Omit<RenderOptions, "wrapper">;
};

export const renderWithProviders = (
  ui: ReactElement,
  {
    manager,
    apiManager,
    account = TEST_ACCOUNT,
    queryClient,
    renderOptions,
  }: RenderWithProvidersOptions
) => {
  const resolvedQueryClient = queryClient ?? createTestQueryClient();

  return render(
    <AppProviders
      manager={manager}
      apiManager={apiManager}
      initialAccount={account}
      queryClient={resolvedQueryClient}
    >
      {ui}
    </AppProviders>,
    renderOptions
  );
};
