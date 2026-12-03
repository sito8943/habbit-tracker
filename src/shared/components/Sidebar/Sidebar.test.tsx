import { screen } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import { renderWithProviders } from "../../../test/renderWithProviders";
import Sidebar from "./Sidebar";

const renderSidebar = (account?: Parameters<typeof renderWithProviders>[1]) =>
  renderWithProviders(
    <MemoryRouter initialEntries={["/"]}>
      <Sidebar />
    </MemoryRouter>,
    account
  );

describe("Sidebar", () => {
  it("links the sections and marks the current one", () => {
    renderSidebar();

    expect(screen.getByRole("link", { name: "Today" })).toHaveAttribute("aria-current", "page");
    expect(screen.getByRole("link", { name: "Calendar" })).not.toHaveAttribute("aria-current");
    expect(screen.getByRole("link", { name: "Sign out" })).toHaveAttribute("href", "/sign-out");
    expect(screen.getByText("tester@example.com")).toBeInTheDocument();
  });

  it("offers sign in to a guest", () => {
    renderSidebar({ account: { guest: true } });

    expect(screen.getByRole("link", { name: "Sign in" })).toHaveAttribute("href", "/sign-out");
    expect(screen.getByText("Guest")).toBeInTheDocument();
  });
});
