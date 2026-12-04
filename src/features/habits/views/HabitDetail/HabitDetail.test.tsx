import { fireEvent, screen, waitFor } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { MemoryRouter, Route, Routes } from "react-router";
import HabitDetail from "./HabitDetail";
import { createMockApi, type MockApiSeed } from "../../../../test/mockApi";
import { renderWithProviders } from "../../../../test/renderWithProviders";
import { AppRoute } from "../../../../shared/utils/routes";
import { addDays, today } from "../../utils/habits";

const renderDetail = (path: string, seed?: MockApiSeed) => {
  const api = createMockApi(seed);
  renderWithProviders(
    <MemoryRouter initialEntries={[path]}>
      <Routes>
        <Route path={AppRoute.Home} element={<p>Today view</p>} />
        <Route path={AppRoute.HabitDetail} element={<HabitDetail />} />
      </Routes>
    </MemoryRouter>,
    { apiManager: api.apiManager }
  );
  return api;
};

describe("HabitDetail view", () => {
  it("shows the habit, its streaks and goal", async () => {
    const day = today();
    renderDetail("/habits/1", {
      habits: [{ id: 1, name: "Read", color: "#3498db", time: "08:00", goal: 10 }],
      logs: [
        { id: 1, habitId: 1, logDate: addDays(day, -1) },
        { id: 2, habitId: 1, logDate: addDays(day, -2) },
      ],
    });

    expect(
      await screen.findByRole("heading", { level: 1, name: "Read" }, { timeout: 10_000 })
    ).toBeInTheDocument();
    expect(screen.getByText("Every day · 08:00")).toBeInTheDocument();
    expect(screen.getByText("2 days completed")).toBeInTheDocument();
    expect(screen.getByText("2/10 times")).toBeInTheDocument();
    expect(screen.getByText("8 to go.")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Mark today as done" })).toBeInTheDocument();
  });

  it("marks today as done", async () => {
    const { state } = renderDetail("/habits/1", {
      habits: [{ id: 1, name: "Read", color: "#3498db" }],
    });

    fireEvent.click(
      await screen.findByRole("button", { name: "Mark today as done" }, { timeout: 10_000 })
    );

    expect(await screen.findByRole("button", { name: "Undo today" })).toBeInTheDocument();
    expect(state.logs.some((log) => log.habitId === 1 && log.logDate === today())).toBe(true);
  });

  it("asks before deleting and goes back to Today", async () => {
    const { state } = renderDetail("/habits/1", {
      habits: [{ id: 1, name: "Read", color: "#3498db" }],
    });

    fireEvent.click(await screen.findByRole("button", { name: "Delete" }, { timeout: 10_000 }));
    expect(await screen.findByRole("dialog", { name: "Delete “Read”?" })).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Delete habit" }));

    expect(await screen.findByText("Today view")).toBeInTheDocument();
    await waitFor(() => expect(state.habits[0].deletedAt).toBeTruthy());
  });

  it("goes back to Today for an unknown habit", async () => {
    renderDetail("/habits/99", { habits: [{ id: 1, name: "Read", color: "#3498db" }] });

    expect(await screen.findByText("Today view", {}, { timeout: 10_000 })).toBeInTheDocument();
  });
});
