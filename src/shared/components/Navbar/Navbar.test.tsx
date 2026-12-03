import { screen } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import { renderWithProviders } from "../../../test/renderWithProviders";
import Navbar from "./Navbar";

const renderNavbar = (account?: Parameters<typeof renderWithProviders>[1]) =>
  renderWithProviders(
    <MemoryRouter initialEntries={["/"]}>
      <Navbar />
    </MemoryRouter>,
    account
  );

describe("Navbar", () => {
  it("renders without crashing", () => {
    renderNavbar();

    expect(screen.getByRole("link", { name: "Today" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Calendar" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Sign out" })).toHaveAttribute("href", "/sign-out");
  });

  it("offers sign in to a guest", () => {
    renderNavbar({ account: { guest: true } });

    expect(screen.getByRole("link", { name: "Sign in" })).toHaveAttribute("href", "/sign-out");
  });
});
