import { fireEvent, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import i18n from "@/i18n";
import { renderWithProviders } from "@/test/renderWithProviders";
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

  it("has a back link", () => {
    renderSettings();

    expect(screen.getByRole("button", { name: "Back" })).toBeInTheDocument();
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

  it("defaults the week start to Sunday and remembers a change", () => {
    const { unmount } = renderSettings();
    expect(screen.getByRole("radio", { name: "Sunday" })).toHaveAttribute("aria-checked", "true");

    fireEvent.click(screen.getByRole("radio", { name: "Monday" }));
    expect(screen.getByRole("radio", { name: "Monday" })).toHaveAttribute("aria-checked", "true");
    expect(JSON.parse(localStorage.getItem("focus_habit_week_start") ?? "")).toBe("monday");

    unmount();
    renderSettings();
    expect(screen.getByRole("radio", { name: "Monday" })).toHaveAttribute("aria-checked", "true");
  });

  it("falls back to Sunday on an unknown stored value", () => {
    localStorage.setItem("focus_habit_week_start", JSON.stringify("friday"));
    renderSettings();

    expect(screen.getByRole("radio", { name: "Sunday" })).toHaveAttribute("aria-checked", "true");
  });

  it("shows the version and the about links", () => {
    renderSettings();

    expect(screen.getByRole("heading", { level: 2, name: "About" })).toBeInTheDocument();
    expect(screen.getByText(`Focus Habit ${__APP_VERSION__}`)).toBeInTheDocument();
    const source = screen.getByRole("link", { name: "Source code" });
    expect(source).toHaveAttribute("href", "https://github.com/sito8943/habbit-tracker");
    expect(source).toHaveAttribute("target", "_blank");
    expect(source).toHaveAttribute("rel", "noopener noreferrer");
    const feedback = screen.getByRole("link", { name: "Feedback and issues" });
    expect(feedback).toHaveAttribute("href", "https://github.com/sito8943/habbit-tracker/issues");
    expect(feedback).toHaveAttribute("rel", "noopener noreferrer");
  });
});
