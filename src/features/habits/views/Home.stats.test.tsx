import { screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { MemoryRouter } from "react-router";
import Home from "./Home";
import { createMockApi, type MockApiSeed } from "@/test/mockApi";
import { renderWithProviders } from "@/test/renderWithProviders";
import { DEFAULT_WEEK_START, HabitFrequency } from "@/features/habits/models";
import { addDays, getWeekDays, today } from "@/features/habits/utils/habits";

const renderHome = (seed: MockApiSeed) => {
  const api = createMockApi(seed);
  renderWithProviders(
    <MemoryRouter initialEntries={["/"]}>
      <Home />
    </MemoryRouter>,
    { apiManager: api.apiManager }
  );
};

describe("Today streaks and period progress", () => {
  it("keeps yesterday's run alive while today is not logged", async () => {
    const day = today();
    renderHome({
      habits: [{ id: 1, name: "Read", color: "#3498db" }],
      logs: [
        { id: 1, habitId: 1, logDate: addDays(day, -1) },
        { id: 2, habitId: 1, logDate: addDays(day, -2) },
      ],
    });
    expect(
      (await screen.findAllByText("2-day streak", {}, { timeout: 10_000 })).length
    ).toBeGreaterThan(0);
    expect(screen.queryByText("No streak yet")).not.toBeInTheDocument();
  });

  it("shows the period of a times-per-week habit on its row", async () => {
    const days = getWeekDays(today(), DEFAULT_WEEK_START).filter((d) => d <= today());
    renderHome({
      habits: [
        { id: 1, name: "Run", color: "#3498db", frequency: HabitFrequency.Week, frequencyValue: 3 },
      ],
      logs: [{ id: 1, habitId: 1, logDate: days[0] }],
    });
    expect(await screen.findByText("1/3 this week", {}, { timeout: 10_000 })).toBeInTheDocument();
  });

  it("shows the period of a times-per-month habit and none for a daily one", async () => {
    renderHome({
      habits: [
        {
          id: 1,
          name: "Call",
          color: "#3498db",
          frequency: HabitFrequency.Month,
          frequencyValue: 2,
        },
        { id: 2, name: "Read", color: "#3498db" },
      ],
    });
    expect(await screen.findByText("0/2 this month", {}, { timeout: 10_000 })).toBeInTheDocument();
    expect(screen.getAllByText(/this (week|month)/)).toHaveLength(1);
  });
});
