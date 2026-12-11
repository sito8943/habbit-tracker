import { fireEvent, screen, waitFor, within } from "@testing-library/react";
import { QueryClient } from "@tanstack/react-query";
import { describe, expect, it } from "vitest";
import { createTestQueryClient } from "@/test/renderWithProviders";
import { MemoryRouter, Route, Routes } from "react-router";
import HabitDetail from "./HabitDetail";
import { createMockApi, type MockApiSeed } from "@/test/mockApi";
import { renderWithProviders } from "@/test/renderWithProviders";
import { AppRoute } from "@/shared/utils/routes";
import { today } from "@/features/habits/utils/habits";

const SEEDED_AT = "2026-01-01T00:00:00.000000Z";
const OTHER_DEVICE_AT = "2026-02-02T00:00:00.000000Z";

const renderDetail = (seed: MockApiSeed, queryClient?: QueryClient) => {
  const api = createMockApi(seed);
  renderWithProviders(
    <MemoryRouter initialEntries={["/habits/1"]}>
      <Routes>
        <Route path={AppRoute.Home} element={<p>Today view</p>} />
        <Route path={AppRoute.HabitDetail} element={<HabitDetail />} />
      </Routes>
    </MemoryRouter>,
    { apiManager: api.apiManager, queryClient }
  );
  return api;
};

const openEditAndRename = async (name: string) => {
  fireEvent.click(await screen.findByRole("button", { name: "Edit" }, { timeout: 10_000 }));
  const dialog = await screen.findByRole("dialog", { name: "Edit habit" });
  fireEvent.change(within(dialog).getByLabelText("Name"), { target: { value: name } });
  return dialog;
};

const habitGets = (requests: { method: string; path: string }[]) =>
  requests.filter((request) => request.method === "GET" && request.path === "/habits").length;

describe("HabitDetail sync conflicts", () => {
  const habitSeed = { id: 1, name: "Read", color: "#3498db", updatedAt: SEEDED_AT };

  it("sends the updatedAt of the row the form was opened with", async () => {
    const { requests, state } = renderDetail({ habits: [habitSeed] });

    const dialog = await openEditAndRename("Read more");
    fireEvent.click(within(dialog).getByRole("button", { name: "Save habit" }));

    await waitFor(() => expect(state.habits[0].name).toBe("Read more"));
    const patch = requests.find((request) => request.method === "PATCH");
    expect(patch?.body).toEqual([expect.objectContaining({ id: 1, baseUpdatedAt: SEEDED_AT })]);
  });

  it("a stale save keeps the dialog open, shows a toast and refetches", async () => {
    const { state, requests } = renderDetail({ habits: [habitSeed] });

    const dialog = await openEditAndRename("Mine");
    // Another device saved first
    state.habits[0] = { ...state.habits[0], name: "Theirs", updatedAt: OTHER_DEVICE_AT };
    const getsBefore = habitGets(requests);
    fireEvent.click(within(dialog).getByRole("button", { name: "Save habit" }));

    expect(
      await screen.findByText("This habit changed on another device. Review and save again.")
    ).toBeInTheDocument();
    expect(screen.getByRole("dialog", { name: "Edit habit" })).toBeInTheDocument();
    expect(within(dialog).getByLabelText("Name")).toHaveValue("Mine");
    // Nothing was written, and the fresh row was fetched
    expect(state.habits[0].name).toBe("Theirs");
    await waitFor(() => expect(habitGets(requests)).toBeGreaterThan(getsBefore));
    expect(await screen.findByRole("heading", { level: 1, name: "Theirs" })).toBeInTheDocument();
    expect(within(dialog).queryByText("Conflict")).not.toBeInTheDocument();

    // Saving again now sends the refreshed base and goes through
    fireEvent.click(within(dialog).getByRole("button", { name: "Save habit" }));
    await waitFor(() => expect(state.habits[0].name).toBe("Mine"));
    const patches = requests.filter((request) => request.method === "PATCH");
    expect(patches.at(-1)?.body).toEqual([
      expect.objectContaining({ baseUpdatedAt: OTHER_DEVICE_AT }),
    ]);
  });

  it("a background refetch while the dialog is open does not move the base forward", async () => {
    const queryClient = createTestQueryClient();
    const { state, requests } = renderDetail({ habits: [habitSeed] }, queryClient);

    const dialog = await openEditAndRename("Mine");
    // Another device saved, and the app refetched (e.g. window focus) with the dialog still open
    state.habits[0] = { ...state.habits[0], name: "Theirs", updatedAt: OTHER_DEVICE_AT };
    await queryClient.invalidateQueries();
    expect(await screen.findByRole("heading", { level: 1, name: "Theirs" })).toBeInTheDocument();
    expect(within(dialog).getByLabelText("Name")).toHaveValue("Mine");

    fireEvent.click(within(dialog).getByRole("button", { name: "Save habit" }));

    expect(
      await screen.findByText("This habit changed on another device. Review and save again.")
    ).toBeInTheDocument();
    expect(state.habits[0].name).toBe("Theirs");
    const patches = requests.filter((request) => request.method === "PATCH");
    expect(patches[0]?.body).toEqual([expect.objectContaining({ baseUpdatedAt: SEEDED_AT })]);
  });

  it("a habit deleted elsewhere closes the dialog, leaves the page and shows a toast", async () => {
    const { state } = renderDetail({ habits: [habitSeed] });

    const dialog = await openEditAndRename("Mine");
    state.habits[0].deletedAt = OTHER_DEVICE_AT;
    fireEvent.click(within(dialog).getByRole("button", { name: "Save habit" }));

    expect(await screen.findByText("Today view")).toBeInTheDocument();
    expect(
      await screen.findByText("This habit was deleted on another device.")
    ).toBeInTheDocument();
    expect(screen.queryByRole("dialog", { name: "Edit habit" })).not.toBeInTheDocument();
  });

  it("unmarking a day already unmarked elsewhere is a silent success", async () => {
    const { state, requests } = renderDetail({
      habits: [habitSeed],
      logs: [{ id: 7, habitId: 1, logDate: today() }],
    });

    const undo = await screen.findByRole("button", { name: "Undo today" }, { timeout: 10_000 });
    // The other device unmarked it first
    state.logs[0].deletedAt = OTHER_DEVICE_AT;
    const logGetsBefore = requests.filter((r) => r.method === "GET" && r.path === "/logs").length;
    fireEvent.click(undo);

    expect(await screen.findByRole("button", { name: "Mark today as done" })).toBeInTheDocument();
    expect(requests.some((r) => r.method === "DELETE" && r.path === "/logs")).toBe(true);
    expect(requests.filter((r) => r.method === "GET" && r.path === "/logs").length).toBeGreaterThan(
      logGetsBefore
    );
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  });
});
