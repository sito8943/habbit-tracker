import { fireEvent, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { MemoryRouter, Route, Routes } from "react-router";
import HabitDetail from "./HabitDetail";
import { holdGets } from "@/test/holdGets";
import { createMockApi } from "@/test/mockApi";
import { renderWithProviders } from "@/test/renderWithProviders";
import { AppRoute } from "@/shared/utils/routes";

const renderDetail = () => {
  const api = createMockApi({ habits: [{ id: 1, name: "Read", color: "#3498db" }] });
  const gate = holdGets(api, "habits");
  renderWithProviders(
    <MemoryRouter initialEntries={["/habits/1"]}>
      <Routes>
        <Route path={AppRoute.Home} element={<p>Today view</p>} />
        <Route path={AppRoute.HabitDetail} element={<HabitDetail />} />
      </Routes>
    </MemoryRouter>,
    { apiManager: api.apiManager }
  );
  return gate;
};

describe("HabitDetail loading and error states", () => {
  it("keeps the back link and shows a skeleton while the habit loads", async () => {
    const gate = renderDetail();

    expect(screen.getByRole("button", { name: "Back" })).toBeInTheDocument();
    expect(screen.getByText("Loading habit").closest("[role=status]")).toBeInTheDocument();
    expect(screen.queryByText("Today view")).not.toBeInTheDocument();

    gate.release();
    expect(
      await screen.findByRole("heading", { level: 1, name: "Read" }, { timeout: 10_000 })
    ).toBeInTheDocument();
  });

  it("shows the failure with Retry instead of leaving for Today as if it did not exist", async () => {
    const gate = renderDetail();

    gate.fail("req-det-1");
    expect(await screen.findByText("Couldn’t load this habit.")).toBeInTheDocument();
    expect(screen.getByText(/Error ID/)).toHaveTextContent("req-det-1");
    expect(screen.queryByText("Today view")).not.toBeInTheDocument();

    gate.stop();
    fireEvent.click(screen.getByRole("button", { name: "Retry" }));
    expect(
      await screen.findByRole("heading", { level: 1, name: "Read" }, { timeout: 10_000 })
    ).toBeInTheDocument();
  });
});
