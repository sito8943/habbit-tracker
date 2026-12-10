import { screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { WEEK_START_STORAGE_KEY } from "@/features/settings/providers/WeekStart/constants";
import { renderWithProviders } from "@/test/renderWithProviders";
import WeekdayToggles from "./WeekdayToggles";

describe("WeekdayToggles", () => {
  afterEach(() => localStorage.clear());

  it.each(["sunday", "monday"])(
    "stays Monday first when weeks start on %s (like mobile)",
    (start) => {
      localStorage.setItem(WEEK_START_STORAGE_KEY, JSON.stringify(start));
      renderWithProviders(<WeekdayToggles mask={1} onToggle={vi.fn()} />);

      const labels = screen.getAllByRole("button").map((button) => button.textContent);
      expect(labels).toEqual(["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"]);
    }
  );
});
