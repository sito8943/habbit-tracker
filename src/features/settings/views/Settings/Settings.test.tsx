import { fireEvent, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import i18n from "../../../../i18n";
import { renderWithProviders } from "../../../../test/renderWithProviders";
import Settings from "./Settings";

const renderSettings = (account?: Parameters<typeof renderWithProviders>[1]) =>
  renderWithProviders(
    <MemoryRouter>
      <Settings />
    </MemoryRouter>,
    account
  );

describe("Settings", () => {
  afterEach(async () => {
    await i18n.changeLanguage("en");
    localStorage.clear();
  });

  it("shows the account email when signed in", () => {
    renderSettings();

    expect(screen.getByRole("heading", { level: 1, name: "Settings" })).toBeInTheDocument();
    expect(screen.getByText("tester@example.com")).toBeInTheDocument();
    expect(screen.queryByRole("link", { name: "Sign in" })).not.toBeInTheDocument();
  });

  it("offers a guest a Sign in", () => {
    renderSettings({ account: { guest: true } });

    expect(screen.getByText(/Guest mode/)).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Sign in" })).toHaveAttribute("href", "/sign-out");
  });

  it("changes the theme", () => {
    renderSettings();

    fireEvent.click(screen.getByRole("radio", { name: "Dark" }));

    expect(screen.getByRole("radio", { name: "Dark" })).toHaveAttribute("aria-checked", "true");
    expect(document.documentElement.dataset.theme).toBe("dark");

    fireEvent.click(screen.getByRole("radio", { name: "Light" }));
    expect(document.documentElement.dataset.theme).toBe("light");
  });

  it("changes the language", async () => {
    renderSettings();

    fireEvent.click(screen.getByRole("radio", { name: "Español" }));

    expect(await screen.findByRole("heading", { level: 1, name: "Ajustes" })).toBeInTheDocument();
    expect(screen.getByRole("radio", { name: "Español" })).toHaveAttribute("aria-checked", "true");
  });
});
