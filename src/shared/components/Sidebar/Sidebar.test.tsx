import { fireEvent, screen, within } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import { vi } from "vitest";
import { renderWithProviders } from "@/test/renderWithProviders";
import { SIDEBAR_STORAGE_KEY } from "@/shared/providers/Sidebar/constants";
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
  beforeEach(() => localStorage.removeItem(SIDEBAR_STORAGE_KEY));

  it("links the sections and marks the current one", () => {
    renderSidebar();

    expect(screen.getByRole("link", { name: "Today" })).toHaveAttribute("aria-current", "page");
    expect(screen.getByRole("link", { name: "Calendar" })).not.toHaveAttribute("aria-current");
    expect(screen.getByRole("link", { name: "Categories" })).toHaveAttribute("href", "/categories");
    expect(screen.queryByText("tester@example.com")).not.toBeInTheDocument();
  });

  it("shows Settings and Sign out in the footer when signed in", () => {
    renderSidebar();

    const footer = screen.getByRole("navigation", { name: "Account navigation" });
    expect(within(footer).getByRole("link", { name: "Settings" })).toHaveAttribute(
      "href",
      "/settings"
    );
    expect(within(footer).getByRole("link", { name: "Sign out" })).toHaveAttribute(
      "href",
      "/sign-out"
    );
    expect(within(footer).queryByRole("link", { name: "Sign in" })).not.toBeInTheDocument();
  });

  it("shows Sign in instead of Sign out for a guest", () => {
    renderSidebar({ account: { guest: true } });

    const footer = screen.getByRole("navigation", { name: "Account navigation" });
    expect(within(footer).getByRole("link", { name: "Settings" })).toBeInTheDocument();
    expect(within(footer).getByRole("link", { name: "Sign in" })).toHaveAttribute(
      "href",
      "/sign-out"
    );
    expect(within(footer).queryByRole("link", { name: "Sign out" })).not.toBeInTheDocument();
  });

  it("calls onNavigate when a link is followed", () => {
    const onNavigate = vi.fn();
    renderSidebar(undefined, onNavigate);

    fireEvent.click(screen.getByRole("link", { name: "Calendar" }));
    expect(onNavigate).toHaveBeenCalledOnce();
  });

  it("collapses, titles the rows and remembers the choice", () => {
    const { unmount } = renderSidebar();
    const toggle = screen.getByRole("button", { name: "Collapse sidebar" });
    expect(toggle).toHaveAttribute("aria-expanded", "true");
    expect(screen.getByRole("link", { name: "Today" })).not.toHaveAttribute("title");

    fireEvent.click(toggle);

    expect(screen.getByRole("button", { name: "Expand sidebar" })).toHaveAttribute(
      "aria-expanded",
      "false"
    );
    expect(screen.getByRole("link", { name: "Today" })).toHaveAttribute("title", "Today");
    expect(localStorage.getItem(SIDEBAR_STORAGE_KEY)).toBe("collapsed");

    unmount();
    renderSidebar();
    expect(screen.getByRole("button", { name: "Expand sidebar" })).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Expand sidebar" }));
    expect(localStorage.getItem(SIDEBAR_STORAGE_KEY)).toBe("open");
  });
});
