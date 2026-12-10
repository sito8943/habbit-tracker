import { screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { WEEK_START_STORAGE_KEY } from "@/features/settings/providers/WeekStart/constants";
import { renderWithProviders } from "@/test/renderWithProviders";
import DayStrip from "./DayStrip";

const weekdays = () =>
  within(screen.getByRole("navigation"))
    .getAllByRole("button")
    .map((button) => button.querySelector(".day-strip__weekday")?.textContent);

describe("DayStrip week start", () => {
  afterEach(() => localStorage.clear());

  it("starts on Sunday by default", () => {
    renderWithProviders(<DayStrip />);

    expect(weekdays()).toEqual(["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"]);
  });

  it("starts on Monday when chosen", () => {
    localStorage.setItem(WEEK_START_STORAGE_KEY, JSON.stringify("monday"));
    renderWithProviders(<DayStrip />);

    expect(weekdays()).toEqual(["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"]);
  });
});
