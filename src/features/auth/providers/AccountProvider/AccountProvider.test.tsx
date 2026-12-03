import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { act, render } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { ApiManager } from "../../../../shared/lib/api";
import { ApiProvider } from "../../../../shared/providers/Api";
import { TEST_ACCOUNT } from "../../../../test/renderWithProviders";
import { AccountProvider } from "./AccountProvider";
import { useAccount } from "./useAccount";
import type { AccountContextValue } from "./types";

describe("AccountProvider", () => {
  it("clears the query cache on sign-out", async () => {
    const queryClient = new QueryClient();
    queryClient.setQueryData(["habits", TEST_ACCOUNT.user?.id], [{ id: 1 }]);
    const fetchFn = vi.fn<typeof fetch>().mockResolvedValue(new Response(null, { status: 204 }));
    let account: AccountContextValue | undefined;
    const Probe = () => {
      account = useAccount();
      return null;
    };

    render(
      <QueryClientProvider client={queryClient}>
        <ApiProvider manager={new ApiManager({ fetchFn })}>
          <AccountProvider initialAccount={TEST_ACCOUNT}>
            <Probe />
          </AccountProvider>
        </ApiProvider>
      </QueryClientProvider>
    );

    expect(queryClient.getQueryData(["habits", TEST_ACCOUNT.user?.id])).toBeDefined();

    await act(async () => {
      await account?.signOut();
    });

    expect(queryClient.getQueryCache().getAll()).toHaveLength(0);
    expect(account?.isAuthenticated).toBe(false);
  });
});
