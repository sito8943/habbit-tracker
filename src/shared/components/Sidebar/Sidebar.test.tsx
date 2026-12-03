import { fireEvent, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import { vi } from "vitest";
import { renderWithProviders } from "../../../test/renderWithProviders";
import Sidebar from "./Sidebar";

const renderSidebar = (
  account?: Parameters<typeof renderWithProviders>[1],
  onNavigate?: () => void
) =>
  renderWithProviders(
    <MemoryRouter initialEntries={["/"]}>
      <Sidebar onNavigate={onNavigate} />
    </MemoryRouter>,
    account
  );

describe("Sidebar", () => {
  it("links the sections, marks the current one and shows the account", () => {
    renderSidebar();

    expect(screen.getByRole("link", { name: "Today" })).toHaveAttribute("aria-current", "page");
    expect(screen.getByRole("link", { name: "Calendar" })).not.toHaveAttribute("aria-current");
    expect(screen.getByRole("link", { name: "Sign out" })).toHaveAttribute("href", "/sign-out");
    expect(screen.getByText("tester@example.com")).toBeInTheDocument();
  });

  it("offers a guest a filled sign in", () => {
    renderSidebar({ account: { guest: true } });

    expect(screen.getByRole("link", { name: "Sign in" })).toHaveAttribute("href", "/sign-out");
    expect(screen.queryByRole("link", { name: "Sign out" })).not.toBeInTheDocument();
  });

  it("calls onNavigate when a link is followed", () => {
    const onNavigate = vi.fn();
    renderSidebar(undefined, onNavigate);

    fireEvent.click(screen.getByRole("link", { name: "Calendar" }));
    expect(onNavigate).toHaveBeenCalledOnce();
  });
});
