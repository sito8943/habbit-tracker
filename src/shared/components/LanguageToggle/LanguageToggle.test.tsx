import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import i18n from "../../../i18n";
import LanguageToggle from "./LanguageToggle";

describe("LanguageToggle", () => {
  it("offers the other language and switches to it", async () => {
    render(<LanguageToggle />);

    fireEvent.click(screen.getByRole("button", { name: "Switch to Español" }));

    expect(await screen.findByRole("button", { name: "Cambiar a English" })).toBeInTheDocument();
    expect(i18n.resolvedLanguage).toBe("es");
    expect(document.documentElement.lang).toBe("es");
    expect(localStorage.getItem("focus_habit_language")).toBe("es");
  });

  it("goes back to English", async () => {
    await i18n.changeLanguage("es");
    render(<LanguageToggle />);

    fireEvent.click(screen.getByRole("button", { name: "Cambiar a English" }));

    expect(await screen.findByRole("button", { name: "Switch to Español" })).toBeInTheDocument();
    expect(document.documentElement.lang).toBe("en");
  });
});
