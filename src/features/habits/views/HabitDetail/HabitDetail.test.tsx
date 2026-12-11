import { fireEvent, screen, waitFor, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { MemoryRouter, Route, Routes } from "react-router";
import HabitDetail from "./HabitDetail";
import { createMockApi, type MockApiSeed } from "@/test/mockApi";
import { renderWithProviders } from "@/test/renderWithProviders";
import { AppRoute } from "@/shared/utils/routes";
import { addDays, today } from "@/features/habits/utils/habits";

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
  it("has a back link", async () => {
    renderDetail("/habits/1", { habits: [{ id: 1, name: "Read", color: "#3498db" }] });

    expect(await screen.findByRole("button", { name: "Back" })).toBeInTheDocument();
  });

  it("shows the habit's icon in the header", async () => {
    renderDetail("/habits/1", {
      habits: [{ id: 1, name: "Gym", color: "#3498db", icon: "dumbbell" }],
    });
    await screen.findByRole("heading", { level: 1, name: "Gym" }, { timeout: 10_000 });
    expect(document.querySelector(".habit-detail__tile svg")).toHaveAttribute(
      "data-icon",
      "dumbbell"
    );
  });

  it("falls back to the first letter for a name it does not know", async () => {
    renderDetail("/habits/1", {
      habits: [{ id: 1, name: "Gym", color: "#3498db", icon: "some-future-icon" }],
    });
    await screen.findByRole("heading", { level: 1, name: "Gym" }, { timeout: 10_000 });
    const tile = document.querySelector(".habit-detail__tile");
    expect(tile?.querySelector("svg")).toBeNull();
    expect(tile).toHaveTextContent("G");
  });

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

  it("edits the habit from the dialog and updates the header", async () => {
    const { state, requests } = renderDetail("/habits/1", {
      habits: [{ id: 1, name: "Read", color: "#3498db", startDate: "2026-01-01" }],
    });

    fireEvent.click(await screen.findByRole("button", { name: "Edit" }, { timeout: 10_000 }));
    const dialog = await screen.findByRole("dialog", { name: "Edit habit" });
    expect(within(dialog).getByLabelText("Name")).toHaveValue("Read");
    fireEvent.change(within(dialog).getByLabelText("Name"), { target: { value: "Read daily" } });
    fireEvent.click(within(dialog).getByRole("button", { name: "Times per week" }));
    fireEvent.change(within(dialog).getByLabelText("Times per week"), { target: { value: "5" } });
    fireEvent.click(within(dialog).getByRole("button", { name: "Save habit" }));

    expect(
      await screen.findByRole("heading", { level: 1, name: "Read daily" })
    ).toBeInTheDocument();
    expect(await screen.findByText("5 times a week")).toBeInTheDocument();
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
    expect(requests.some((request) => request.method === "PATCH")).toBe(true);
    expect(state.habits[0]).toMatchObject({
      name: "Read daily",
      frequency: "week",
      frequencyValue: 5,
      startDate: "2026-01-01",
    });
  });

  it("goes back to Today for an unknown habit", async () => {
    renderDetail("/habits/99", { habits: [{ id: 1, name: "Read", color: "#3498db" }] });

    expect(await screen.findByText("Today view", {}, { timeout: 10_000 })).toBeInTheDocument();
  });

  it("shows the category chip, and none when the category is gone", async () => {
    const seed = {
      categories: [{ id: 1, name: "Health", color: "#2ecc71" }],
    };
    renderDetail("/habits/1", {
      ...seed,
      habits: [{ id: 1, name: "Run", color: "#3498db", categoryId: 1 }],
    });
    expect(await screen.findByText("Health", undefined, { timeout: 10_000 })).toBeInTheDocument();
  });

  it("shows no chip for a deleted category", async () => {
    renderDetail("/habits/1", {
      categories: [{ id: 1, name: "Health", color: "#2ecc71" }],
      habits: [{ id: 1, name: "Run", color: "#3498db", categoryId: 99 }],
    });
    await screen.findByRole("heading", { level: 1, name: "Run" }, { timeout: 10_000 });
    expect(screen.queryByText("Health")).not.toBeInTheDocument();
  });

  it("shows a quit habit by clean days, relapses and a days-in-a-row goal", async () => {
    const day = today();
    renderDetail("/habits/1", {
      habits: [
        {
          id: 1,
          name: "Sugar",
          color: "#e74c3c",
          kind: "quit",
          goal: 30,
          startDate: addDays(day, -9),
        },
      ],
      logs: [{ id: 1, habitId: 1, logDate: addDays(day, -4) }],
    });

    expect(
      await screen.findByRole("heading", { level: 1, name: "Sugar" }, { timeout: 10_000 })
    ).toBeInTheDocument();
    // Clean since the relapse 4 days ago; 9 clean days out of 10 since the start (today included)
    expect(screen.getByText("9 clean days")).toBeInTheDocument();
    expect(screen.getByText("Clean")).toBeInTheDocument();
    expect(screen.getByText("4/30 days in a row")).toBeInTheDocument();
    expect(screen.getByText(/Relapses by weekday/)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "I relapsed today" })).toBeInTheDocument();
  });

  it("logs and undoes today's relapse", async () => {
    const { state } = renderDetail("/habits/1", {
      habits: [
        { id: 1, name: "Sugar", color: "#e74c3c", kind: "quit", startDate: addDays(today(), -3) },
      ],
    });

    fireEvent.click(
      await screen.findByRole("button", { name: "I relapsed today" }, { timeout: 10_000 })
    );

    expect(await screen.findByRole("button", { name: "Undo today’s relapse" })).toBeInTheDocument();
    expect(state.logs.some((log) => log.habitId === 1 && log.logDate === today())).toBe(true);
    expect(screen.getByText("3 clean days")).toBeInTheDocument();
  });
});
