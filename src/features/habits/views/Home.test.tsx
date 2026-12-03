import { fireEvent, screen, waitFor } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { MemoryRouter, Route, Routes } from "react-router";
import Home from "./Home";
import { createMockApi, type MockApiSeed } from "../../../test/mockApi";
import { renderWithProviders } from "../../../test/renderWithProviders";
import { today } from "../utils/habits";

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

describe("Home view", () => {
  it("renders habits and progress from the API", async () => {
    const selectedDate = today();

    renderHome({
      habits: [
        { id: 1, name: "Read", color: "#3498db" },
        { id: 2, name: "Workout", color: "#2ecc71" },
      ],
      logs: [{ id: 1, habitId: 1, logDate: selectedDate }],
    });

    expect(await screen.findByText("Read", {}, { timeout: 10_000 })).toBeInTheDocument();
    expect(screen.getByRole("heading", { level: 2 })).toHaveTextContent(
      `${selectedDate} — 1/2 done`
    );
    expect(screen.getByRole("button", { name: "Add" })).toBeInTheDocument();
  });

  it("hides soft-deleted habits", async () => {
    renderHome({
      habits: [
        { id: 1, name: "Read", color: "#3498db" },
        { id: 2, name: "Gone", color: "#2ecc71", deletedAt: "2026-02-01T00:00:00.000000Z" },
      ],
    });

    expect(await screen.findByText("Read", {}, { timeout: 10_000 })).toBeInTheDocument();
    expect(screen.queryByText("Gone")).not.toBeInTheDocument();
  });

  it("creates a new habit from the form and lists it", async () => {
    const { state } = renderHome();

    fireEvent.change(screen.getByPlaceholderText("New habit..."), {
      target: { value: "Write tests" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Add" }));

    expect(await screen.findByText("Write tests", {}, { timeout: 10_000 })).toBeInTheDocument();
    expect(state.habits).toHaveLength(1);
  });

  it("marks and unmarks the selected day with POST and DELETE", async () => {
    const { requests, state } = renderHome({
      habits: [{ id: 1, name: "Read", color: "#3498db" }],
    });

    const checkbox = await screen.findByRole("checkbox", { name: "Read" }, { timeout: 10_000 });
    fireEvent.click(checkbox);

    await waitFor(() => expect(screen.getByRole("checkbox", { name: "Read" })).toBeChecked());
    expect(requests.find((request) => request.path === "/logs/batch")?.body).toEqual([
      { clientId: expect.any(String), habitId: 1, logDate: today() },
    ]);

    fireEvent.click(screen.getByRole("checkbox", { name: "Read" }));

    await waitFor(() => expect(screen.getByRole("checkbox", { name: "Read" })).not.toBeChecked());
    const remove = requests.find((request) => request.method === "DELETE");
    expect(remove?.path).toBe("/logs");
    expect(remove?.body).toEqual([state.logs[0].id]);
  });
});
