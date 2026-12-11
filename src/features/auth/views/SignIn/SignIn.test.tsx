import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { QueryClientProvider } from "@tanstack/react-query";
import { MemoryRouter, Route, Routes } from "react-router";
import { describe, expect, it, vi } from "vitest";
import { ApiManager } from "@/shared/lib/api";
import { ApiProvider } from "@/shared/providers/Api";
import { jsonResponse, makeJwt } from "@/test/http";
import { createTestQueryClient } from "@/test/renderWithProviders";
import { AccountProvider } from "@/features/auth/providers/AccountProvider";
import SignIn from "./SignIn";

const renderSignIn = (fetchFn: typeof fetch) =>
  render(
    <QueryClientProvider client={createTestQueryClient()}>
      <ApiProvider manager={new ApiManager({ authUrl: "https://auth.test", fetchFn })}>
        <AccountProvider>
          <MemoryRouter initialEntries={["/auth"]}>
            <Routes>
              <Route path="/auth" element={<SignIn />} />
              <Route path="/" element={<p>home page</p>} />
            </Routes>
          </MemoryRouter>
        </AccountProvider>
      </ApiProvider>
    </QueryClientProvider>
  );

const fillAndSubmit = (email: string, password: string) => {
  fireEvent.change(screen.getByLabelText("Email"), { target: { value: email } });
  fireEvent.change(screen.getByLabelText("Password"), { target: { value: password } });
  fireEvent.click(screen.getByRole("button", { name: "Sign in" }));
};

describe("SignIn", () => {
  it("submits credentials, stores the session and goes home", async () => {
    const fetchFn = vi.fn<typeof fetch>().mockResolvedValue(
      jsonResponse(200, {
        id: 7,
        username: "ana",
        email: "ana@example.com",
        admin: false,
        emailConfirmed: true,
        token: makeJwt(Math.floor(Date.now() / 1000) + 3600),
        refreshToken: "refresh-1",
      })
    );

    renderSignIn(fetchFn);
    fillAndSubmit("ana@example.com", "secret1");

    expect(await screen.findByText("home page")).toBeInTheDocument();
    const [url, init] = fetchFn.mock.calls[0];
    expect(url).toBe("https://auth.test/auth/sign-in");
    expect(JSON.parse(String(init?.body))).toEqual({
      email: "ana@example.com",
      password: "secret1",
      rememberMe: true,
    });
    expect(localStorage.getItem("focus_habit_session")).not.toBeNull();
  });

  it("shows a back arrow that falls back to Today when opened directly", () => {
    renderSignIn(vi.fn<typeof fetch>());

    fireEvent.click(screen.getByRole("button", { name: "Back" }));

    expect(screen.getByText("home page")).toBeInTheDocument();
  });

  it("shows an error on invalid credentials", async () => {
    const fetchFn = vi
      .fn<typeof fetch>()
      .mockResolvedValue(jsonResponse(401, { message: "Unauthorized" }));

    renderSignIn(fetchFn);
    fillAndSubmit("ana@example.com", "wrong");

    expect(await screen.findByText("Invalid email or password.")).toBeInTheDocument();
    await waitFor(() => expect(screen.getByRole("button", { name: "Sign in" })).toBeEnabled());
  });

  it("validates required fields without calling the server", () => {
    const fetchFn = vi.fn<typeof fetch>();

    renderSignIn(fetchFn);
    fireEvent.click(screen.getByRole("button", { name: "Sign in" }));

    expect(screen.getByText("Email is required.")).toBeInTheDocument();
    expect(screen.getByText("Password is required.")).toBeInTheDocument();
    expect(fetchFn).not.toHaveBeenCalled();
  });

  it("continues as guest without calling the server", async () => {
    localStorage.clear();
    const fetchFn = vi.fn<typeof fetch>();
    renderSignIn(fetchFn);

    fireEvent.click(screen.getByRole("button", { name: "Continue as guest" }));

    expect(await screen.findByText("home page")).toBeInTheDocument();
    expect(fetchFn).not.toHaveBeenCalled();
    expect(localStorage.getItem("focus_habit_guest")).toBe("true");
  });
});
