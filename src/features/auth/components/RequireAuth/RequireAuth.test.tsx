import { render, screen } from "@testing-library/react";
import { QueryClientProvider } from "@tanstack/react-query";
import { MemoryRouter, Route, Routes } from "react-router";
import { describe, expect, it } from "vitest";
import { ApiManager } from "../../../../shared/lib/api";
import { ApiProvider } from "../../../../shared/providers/Api";
import { TEST_ACCOUNT, createTestQueryClient } from "../../../../test/renderWithProviders";
import { AccountProvider } from "../../providers/AccountProvider";
import type { Account } from "@sito/app-core";
import RequireAuth from "./RequireAuth";

const renderGuard = (initialAccount?: Account) =>
  render(
    <QueryClientProvider client={createTestQueryClient()}>
      <ApiProvider manager={new ApiManager({ fetchFn: vi.fn<typeof fetch>() })}>
        <AccountProvider initialAccount={initialAccount}>
          <MemoryRouter initialEntries={["/private"]}>
            <Routes>
              <Route path="/auth" element={<p>sign in page</p>} />
              <Route element={<RequireAuth />}>
                <Route path="/private" element={<p>private page</p>} />
              </Route>
            </Routes>
          </MemoryRouter>
        </AccountProvider>
      </ApiProvider>
    </QueryClientProvider>
  );

describe("RequireAuth", () => {
  it("redirects to sign in when there is no session", () => {
    renderGuard();

    expect(screen.getByText("sign in page")).toBeInTheDocument();
    expect(screen.queryByText("private page")).not.toBeInTheDocument();
  });

  it("renders nested routes for an authenticated account", () => {
    renderGuard(TEST_ACCOUNT);

    expect(screen.getByText("private page")).toBeInTheDocument();
  });
});
