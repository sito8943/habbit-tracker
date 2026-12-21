import { fireEvent, screen, waitFor } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { MemoryRouter, Route, Routes } from "react-router";
import Home from "./Home";
import { createMockApi, type MockApi, type MockApiSeed } from "@/test/mockApi";
import { jsonResponse } from "@/test/http";
import { holdGets } from "@/test/holdGets";
import { DEFAULT_HABIT_LIST_OPTIONS, HabitView } from "@/features/habits/hooks";
import { HABIT_LIST_OPTIONS_STORAGE_KEY } from "@/features/habits/hooks/useHabitList/constants";
import { createTestQueryClient, renderWithProviders } from "@/test/renderWithProviders";

const renderHome = (seed?: MockApiSeed) => {
  const api = createMockApi(seed);
  const queryClient = createTestQueryClient();
  renderWithProviders(
    <MemoryRouter initialEntries={["/"]}>
      <Routes>
        <Route path="/" element={<Home />} />
      </Routes>
    </MemoryRouter>,
    { apiManager: api.apiManager, queryClient }
  );
  return { api, queryClient };
};

const holdHabitsGets = (api: MockApi) => holdGets(api, "habits");

const HABIT = { id: 1, name: "Read", color: "#3498db" };

describe("Today loading, error and empty states", () => {
  it("shows a skeleton, not 'No habits yet', while the habits load", async () => {
    const api = createMockApi({ habits: [HABIT] });
    const queryClient = createTestQueryClient();
    const gate = holdHabitsGets(api);
    renderWithProviders(
      <MemoryRouter>
        <Home />
      </MemoryRouter>,
      { apiManager: api.apiManager, queryClient }
    );

    expect(await screen.findByRole("heading", { level: 1 })).toBeInTheDocument();
    expect(screen.getByText("Loading habits").closest("[role=status]")).toBeInTheDocument();
    expect(screen.queryByText("No habits yet.")).not.toBeInTheDocument();

    // The progress and side cards are already there as placeholders, so the list keeps its width
    expect(document.querySelector(".progress-summary-skeleton")).toBeInTheDocument();
    expect(document.querySelector(".today__side .selected-habit-skeleton")).toBeInTheDocument();

    gate.release();
    expect(
      await screen.findByRole("checkbox", { name: "Mark Read as done" }, { timeout: 10_000 })
    ).toBeInTheDocument();
    expect(screen.queryByText("Loading habits")).not.toBeInTheDocument();
    expect(document.querySelector(".selected-habit-skeleton")).not.toBeInTheDocument();
  });

  it("shows grid-shaped placeholders while the habits load in the grid view", async () => {
    localStorage.setItem(
      HABIT_LIST_OPTIONS_STORAGE_KEY,
      JSON.stringify({ ...DEFAULT_HABIT_LIST_OPTIONS, view: HabitView.Grid })
    );
    const api = createMockApi({ habits: [HABIT] });
    const gate = holdHabitsGets(api);
    renderWithProviders(
      <MemoryRouter>
        <Home />
      </MemoryRouter>,
      { apiManager: api.apiManager }
    );

    expect(await screen.findByText("Loading habits")).toBeInTheDocument();
    expect(document.querySelectorAll(".habit-list-skeleton__card").length).toBeGreaterThan(0);
    expect(screen.queryByText("No habits yet.")).not.toBeInTheDocument();

    gate.release();
    expect(
      await screen.findByRole("checkbox", { name: "Mark Read as done" }, { timeout: 10_000 })
    ).toBeInTheDocument();
    expect(document.querySelector(".habit-list-skeleton")).toBeNull();
    localStorage.removeItem(HABIT_LIST_OPTIONS_STORAGE_KEY);
  });

  it("shows the failure with Retry, never 'No habits yet', and Retry asks again", async () => {
    const api = createMockApi({ habits: [HABIT] });
    const gate = holdHabitsGets(api);
    renderWithProviders(
      <MemoryRouter>
        <Home />
      </MemoryRouter>,
      { apiManager: api.apiManager }
    );

    gate.fail();
    expect(await screen.findByText("Couldn’t load your habits.")).toBeInTheDocument();
    expect(screen.queryByText("No habits yet.")).not.toBeInTheDocument();
    expect(screen.queryByText("boom")).not.toBeInTheDocument();

    gate.stop();
    fireEvent.click(screen.getByRole("button", { name: "Retry" }));

    expect(
      await screen.findByRole("checkbox", { name: "Mark Read as done" }, { timeout: 10_000 })
    ).toBeInTheDocument();
    expect(screen.queryByText("Couldn’t load your habits.")).not.toBeInTheDocument();
  });

  it("shows the server's request id with a copy button when the failure has one", async () => {
    const api = createMockApi({ habits: [HABIT] });
    const gate = holdHabitsGets(api);
    renderWithProviders(
      <MemoryRouter>
        <Home />
      </MemoryRouter>,
      { apiManager: api.apiManager }
    );

    gate.fail("req-4f2a");
    expect(await screen.findByText("Couldn’t load your habits.")).toBeInTheDocument();
    expect(screen.getByText(/Error ID/)).toHaveTextContent("req-4f2a");
    expect(screen.getByRole("button", { name: "Copy Error ID" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Retry" })).toBeInTheDocument();
  });

  it("shows no error id when the server sent none", async () => {
    const api = createMockApi({ habits: [HABIT] });
    const gate = holdHabitsGets(api);
    renderWithProviders(
      <MemoryRouter>
        <Home />
      </MemoryRouter>,
      { apiManager: api.apiManager }
    );

    gate.fail();
    expect(await screen.findByText("Couldn’t load your habits.")).toBeInTheDocument();
    expect(screen.queryByText(/Error ID/)).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Copy Error ID" })).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Retry" })).toBeInTheDocument();
  });

  it("offers one button to create the first habit, which opens the dialog", async () => {
    renderHome();

    fireEvent.click(await screen.findByRole("button", { name: "Add your first habit" }));

    expect(await screen.findByRole("dialog", { name: "New habit" })).toBeInTheDocument();
  });

  it("keeps the checks usable and the list on screen while the habits reload", async () => {
    const { api, queryClient } = renderHome({ habits: [HABIT] });
    const name = "Mark Read as done";
    await screen.findByRole("checkbox", { name }, { timeout: 10_000 });

    const gate = holdHabitsGets(api);
    void queryClient.invalidateQueries();
    const list = screen.getByRole("region", { name: "Habits" });
    await waitFor(() => expect(list).toHaveAttribute("data-fetching", "true"));
    expect(screen.getByRole("checkbox", { name })).toBeEnabled();

    fireEvent.click(screen.getByRole("checkbox", { name }));
    await waitFor(() => expect(screen.getByRole("checkbox", { name })).toBeChecked());

    gate.release();
    await waitFor(() => expect(list).not.toHaveAttribute("data-fetching"));
    expect(screen.getByRole("checkbox", { name })).toBeInTheDocument();
  });

  it("tells the user when a check could not be saved", async () => {
    const api = createMockApi({ habits: [HABIT] });
    const server = api.fetchFn.getMockImplementation()!;
    renderWithProviders(
      <MemoryRouter>
        <Home />
      </MemoryRouter>,
      { apiManager: api.apiManager }
    );
    const name = "Mark Read as done";
    const checkbox = await screen.findByRole("checkbox", { name }, { timeout: 10_000 });
    api.fetchFn.mockImplementation(async (input, init) =>
      init?.method === "POST" && String(input).endsWith("/logs/batch")
        ? jsonResponse(500, { message: "boom" })
        : server(input, init)
    );

    fireEvent.click(checkbox);

    expect(await screen.findByText("Couldn’t save, try again.")).toBeInTheDocument();
    await waitFor(() => expect(screen.getByRole("checkbox", { name })).not.toBeChecked());
  });
});
