import { fireEvent, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it } from "vitest";
import { MemoryRouter, Route, Routes } from "react-router";
import Home from "./Home";
import { createMockApi, type MockApiSeed } from "@/test/mockApi";
import { renderWithProviders } from "@/test/renderWithProviders";
import { today } from "@/features/habits/utils/habits";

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
};

const habits = [{ id: 1, name: "Read", color: "#3498db" }];
const check = async () =>
  fireEvent.click(
    await screen.findByRole("checkbox", { name: "Mark Read as done" }, { timeout: 10_000 })
  );

describe("Day celebration", () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it("shows when the last due habit of today gets checked", async () => {
    renderHome({ habits });

    await check();

    expect(await screen.findByText("Good job!")).toBeInTheDocument();
    expect(screen.getByRole("status")).toHaveTextContent("Every habit done today.");
    expect(localStorage.getItem("focus_habit_celebrated")).toBe(today());
  });

  it("does not show on load when the day is already complete", async () => {
    renderHome({ habits, logs: [{ id: 1, habitId: 1, logDate: today() }] });

    await screen.findByRole("checkbox", { name: "Mark Read as done" }, { timeout: 10_000 });
    expect(screen.queryByText("Good job!")).not.toBeInTheDocument();
  });

  it("does not show twice the same day", async () => {
    localStorage.setItem("focus_habit_celebrated", today());
    renderHome({ habits });

    await check();

    await waitFor(() =>
      expect(screen.getByRole("checkbox", { name: "Mark Read as done" })).toBeChecked()
    );
    expect(screen.queryByText("Good job!")).not.toBeInTheDocument();
  });

  it("dismisses itself", async () => {
    renderHome({ habits });

    await check();

    await screen.findByText("Good job!");
    await waitFor(() => expect(screen.queryByText("Good job!")).not.toBeInTheDocument(), {
      timeout: 4000,
    });
  });
});
