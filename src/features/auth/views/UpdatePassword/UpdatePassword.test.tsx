import { fireEvent, render, screen } from "@testing-library/react";
import { QueryClientProvider } from "@tanstack/react-query";
import { MemoryRouter, Route, Routes } from "react-router";
import { describe, expect, it, vi } from "vitest";
import { ApiManager } from "@/shared/lib/api";
import { ApiProvider } from "@/shared/providers/Api";
import { createTestQueryClient } from "@/test/renderWithProviders";
import UpdatePassword from "./UpdatePassword";

const renderUpdatePassword = () =>
  render(
    <QueryClientProvider client={createTestQueryClient()}>
      <ApiProvider
        manager={new ApiManager({ authUrl: "https://auth.test", fetchFn: vi.fn<typeof fetch>() })}
      >
        <MemoryRouter initialEntries={["/auth/update-password"]}>
          <Routes>
            <Route path="/auth/update-password" element={<UpdatePassword />} />
            <Route path="/auth" element={<p>sign in page</p>} />
          </Routes>
        </MemoryRouter>
      </ApiProvider>
    </QueryClientProvider>
  );

describe("UpdatePassword", () => {
  it("shows a back arrow that falls back to sign in when opened directly", () => {
    renderUpdatePassword();

    fireEvent.click(screen.getByRole("button", { name: "Back" }));

    expect(screen.getByText("sign in page")).toBeInTheDocument();
  });
});
