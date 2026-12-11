import { fireEvent, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { MemoryRouter, Route, Routes } from "react-router";
import Home from "./Home";
import { createMockApi, type MockApiSeed } from "@/test/mockApi";
import { renderWithProviders } from "@/test/renderWithProviders";
import { addDays, today } from "@/features/habits/utils/habits";

const { track } = vi.hoisted(() => ({ track: vi.fn() }));

vi.mock("@/shared/lib/featureUsage/useTrackFeature", () => ({ useTrackFeature: () => track }));

const renderHome = (seed?: MockApiSeed) => {
  const api = createMockApi(seed);
  renderWithProviders(
    <MemoryRouter initialEntries={["/"]}>
      <Routes>
        <Route path="/" element={<Home />} />
      </Routes>
    </MemoryRouter>,
    { apiManager: api.apiManager }
  );
  return api;
};

const SEED: MockApiSeed = {
  habits: [
    { id: 1, name: "Read", color: "#3498db" },
    { id: 2, name: "Sugar", color: "#e74c3c", kind: "quit", startDate: addDays(today(), -5) },
  ],
};

describe("Home feature usage", () => {
  beforeEach(() => track.mockClear());

  it("counts habit.create once the habit is saved", async () => {
    renderHome();

    fireEvent.click(await screen.findByRole("button", { name: "New habit" }));
    fireEvent.change(await screen.findByLabelText("Name"), { target: { value: "Gym" } });
    fireEvent.click(screen.getByRole("button", { name: "Save habit" }));

    await waitFor(() => expect(track).toHaveBeenCalledWith("habit.create"));
    expect(track).toHaveBeenCalledTimes(1);
  });

  it("counts mark_done, unmark and a quit habit's relapse from the toggle result", async () => {
    renderHome(SEED);

    const read = await screen.findByRole(
      "checkbox",
      { name: "Mark Read as done" },
      { timeout: 10_000 }
    );
    fireEvent.click(read);
    await waitFor(() => expect(track).toHaveBeenCalledWith("habit.mark_done"));

    fireEvent.click(await screen.findByRole("checkbox", { name: "Mark Read as done" }));
    await waitFor(() => expect(track).toHaveBeenCalledWith("habit.unmark"));

    fireEvent.click(screen.getByRole("checkbox", { name: "Mark a relapse on Sugar" }));
    await waitFor(() => expect(track).toHaveBeenCalledWith("habit.log_relapse"));
    expect(track.mock.calls.filter(([feature]) => feature === "habit.mark_done")).toHaveLength(1);
  });

  it("counts view.toggle_grid when the layout changes, not when it stays", async () => {
    renderHome(SEED);

    await screen.findByRole("checkbox", { name: "Mark Read as done" }, { timeout: 10_000 });
    fireEvent.click(screen.getByRole("button", { name: "List view" }));
    expect(track).not.toHaveBeenCalledWith("view.toggle_grid");

    fireEvent.click(screen.getByRole("button", { name: "Grid view" }));
    expect(track).toHaveBeenCalledWith("view.toggle_grid");
    expect(track).toHaveBeenCalledTimes(1);
  });

  it("counts shortcuts.use once per keyboard action", async () => {
    renderHome(SEED);

    await screen.findByRole("checkbox", { name: "Mark Read as done" }, { timeout: 10_000 });
    fireEvent.keyDown(window, { key: "?", shiftKey: true });

    expect(track).toHaveBeenCalledWith("shortcuts.open_help");
    expect(track.mock.calls.filter(([feature]) => feature === "shortcuts.use")).toHaveLength(1);
  });
});
