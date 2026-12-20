import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { QueryClientProvider } from "@tanstack/react-query";
import { MemoryRouter, Route, Routes } from "react-router";
import { describe, expect, it, vi } from "vitest";
import { ApiManager } from "@/shared/lib/api";
import { ApiProvider } from "@/shared/providers/Api";
import { createTestQueryClient } from "@/test/renderWithProviders";
import Recovery from "./Recovery";

const renderRecovery = (fetchFn: typeof fetch = vi.fn<typeof fetch>()) =>
  render(
    <QueryClientProvider client={createTestQueryClient()}>
      <ApiProvider manager={new ApiManager({ authUrl: "https://auth.test", fetchFn })}>
        <MemoryRouter initialEntries={["/auth/recovery"]}>
          <Routes>
            <Route path="/auth/recovery" element={<Recovery />} />
            <Route path="/auth" element={<p>sign in page</p>} />
          </Routes>
        </MemoryRouter>
      </ApiProvider>
    </QueryClientProvider>
  );

describe("Recovery", () => {
  it("shows a back arrow that falls back to sign in when opened directly", () => {
    renderRecovery();

    fireEvent.click(screen.getByRole("button", { name: "Back" }));

    expect(screen.getByText("sign in page")).toBeInTheDocument();
  });

  it("sends once when submitted twice, and keeps the button's label while sending", async () => {
    const fetchFn = vi.fn<typeof fetch>(() => new Promise<Response>(() => {}));
    renderRecovery(fetchFn);
    fireEvent.change(screen.getByLabelText("Email"), { target: { value: "a@b.co" } });

    const submit = screen.getByRole("button", { name: /Send/ });
    fireEvent.click(submit);
    fireEvent.click(submit);
    fireEvent.submit(submit.closest("form")!);

    await waitFor(() => expect(submit).toHaveAttribute("aria-busy", "true"));
    expect(fetchFn).toHaveBeenCalledTimes(1);
    expect(submit).toHaveTextContent("Send");
  });
});
