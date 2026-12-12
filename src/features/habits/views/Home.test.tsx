import { fireEvent, screen, waitFor, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { MemoryRouter, Route, Routes } from "react-router";
import Home from "./Home";
import { createMockApi, type MockApi, type MockApiSeed } from "@/test/mockApi";
import { jsonResponse } from "@/test/http";
import { renderWithProviders } from "@/test/renderWithProviders";
import { addDays, today } from "@/features/habits/utils/habits";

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

/** Holds every POST /logs/batch until the returned release is called, then answers with `answer` */
const holdLogPosts = (api: MockApi, answer?: () => Response) => {
  const server = api.fetchFn.getMockImplementation();
  let release = () => {};
  const gate = new Promise<void>((resolve) => {
    release = resolve;
  });
  api.fetchFn.mockImplementation(async (input, init) => {
    if (init?.method === "POST" && String(input).endsWith("/logs/batch")) {
      await gate;
      if (answer) return answer();
    }
    return server!(input, init);
  });
  return release;
};

describe("Home view", () => {
  it("has no back link", async () => {
    renderHome();

    await screen.findByRole("heading", { level: 1 });
    expect(screen.queryByRole("button", { name: "Back" })).not.toBeInTheDocument();
  });

  it("renders habits and progress from the API", async () => {
    const selectedDate = today();

    renderHome({
      habits: [
        { id: 1, name: "Read", color: "#3498db" },
        { id: 2, name: "Workout", color: "#2ecc71" },
      ],
      logs: [{ id: 1, habitId: 1, logDate: selectedDate }],
    });

    expect(await screen.findByText("1/2 done", {}, { timeout: 10_000 })).toBeInTheDocument();
    expect(screen.getByText("50%")).toBeInTheDocument();
    // The heatmap lives inside the summary card: 26 columns x 4 rows in jsdom
    const card = screen.getByRole("button", { name: /1\/2 done/ }).closest(".progress-summary");
    expect(card?.querySelectorAll(".compact-heatmap__grid .heatmap__cell")).toHaveLength(104);
    expect(screen.getByRole("checkbox", { name: "Mark Read as done" })).toBeChecked();
    expect(screen.getByRole("checkbox", { name: "Mark Workout as done" })).not.toBeChecked();
    expect(screen.getByRole("button", { name: "New habit" })).toBeInTheDocument();
  });

  it("hides soft-deleted habits", async () => {
    renderHome({
      habits: [
        { id: 1, name: "Read", color: "#3498db" },
        { id: 2, name: "Gone", color: "#2ecc71", deletedAt: "2026-02-01T00:00:00.000000Z" },
      ],
    });

    expect(
      await screen.findByRole("checkbox", { name: "Mark Read as done" }, { timeout: 10_000 })
    ).toBeInTheDocument();
    expect(screen.queryByText("Gone")).not.toBeInTheDocument();
  });

  it("shows the New habit button when there are no habits", async () => {
    renderHome();

    expect(await screen.findByText("No habits yet.")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "New habit" })).toBeInTheDocument();
  });

  it("creates a new habit from the button and the dialog, then lists it", async () => {
    const { state, requests } = renderHome();

    fireEvent.click(await screen.findByRole("button", { name: "New habit" }));
    const dialog = await screen.findByRole("dialog", { name: "New habit" });
    fireEvent.change(within(dialog).getByLabelText("Name"), { target: { value: "Write tests" } });
    fireEvent.click(within(dialog).getByRole("button", { name: "Save habit" }));

    expect(
      await screen.findByRole("checkbox", { name: "Mark Write tests as done" }, { timeout: 10_000 })
    ).toBeInTheDocument();
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
    expect(state.habits).toHaveLength(1);
    expect(requests.find((request) => request.path === "/habits/batch")?.body).toEqual([
      expect.objectContaining({ name: "Write tests", color: "#e74c3c", frequency: "daily" }),
    ]);
  });

  it("closes the dialog with Cancel without saving", async () => {
    const { state } = renderHome();

    fireEvent.click(await screen.findByRole("button", { name: "New habit" }));
    const dialog = await screen.findByRole("dialog", { name: "New habit" });
    fireEvent.click(within(dialog).getByRole("button", { name: "Cancel" }));

    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
    expect(state.habits).toHaveLength(0);
  });

  it("marks and unmarks the selected day with POST and DELETE", async () => {
    const { requests, state } = renderHome({
      habits: [{ id: 1, name: "Read", color: "#3498db" }],
    });

    const name = "Mark Read as done";
    const checkbox = await screen.findByRole("checkbox", { name }, { timeout: 10_000 });
    fireEvent.click(checkbox);

    await waitFor(() => expect(screen.getByRole("checkbox", { name })).toBeChecked());
    expect(requests.find((request) => request.path === "/logs/batch")?.body).toEqual([
      { clientId: expect.any(String), habitId: 1, logDate: today() },
    ]);

    await waitFor(() => expect(screen.getByRole("checkbox", { name })).toBeEnabled());
    fireEvent.click(screen.getByRole("checkbox", { name }));

    await waitFor(() => expect(screen.getByRole("checkbox", { name })).not.toBeChecked());
    const remove = requests.find((request) => request.method === "DELETE");
    expect(remove?.path).toBe("/logs");
    expect(remove?.body).toEqual([state.logs[0].id]);
  });

  it("ticks the check right away while the server is still saving", async () => {
    const api = renderHome({ habits: [{ id: 1, name: "Read", color: "#3498db" }] });
    const name = "Mark Read as done";
    const checkbox = await screen.findByRole("checkbox", { name }, { timeout: 10_000 });
    const release = holdLogPosts(api);

    fireEvent.click(checkbox);

    await waitFor(() => expect(screen.getByRole("checkbox", { name })).toBeChecked());
    expect(screen.getByRole("checkbox", { name })).toBeEnabled();
    expect(api.state.logs).toHaveLength(0);

    release();
    await waitFor(() => expect(api.state.logs).toHaveLength(1));
    expect(screen.getByRole("checkbox", { name })).toBeChecked();
  });

  it("unticks the check again when saving fails", async () => {
    const api = renderHome({ habits: [{ id: 1, name: "Read", color: "#3498db" }] });
    const name = "Mark Read as done";
    const checkbox = await screen.findByRole("checkbox", { name }, { timeout: 10_000 });
    const release = holdLogPosts(api, () => jsonResponse(500, { message: "boom" }));

    fireEvent.click(checkbox);
    await waitFor(() => expect(screen.getByRole("checkbox", { name })).toBeChecked());

    release();
    await waitFor(() => expect(screen.getByRole("checkbox", { name })).not.toBeChecked());
  });

  it("shows the picked habit in the side card and logs it from there", async () => {
    renderHome({
      habits: [
        { id: 1, name: "Read", color: "#3498db" },
        { id: 2, name: "Workout", color: "#2ecc71" },
      ],
    });

    const card = await screen.findByRole(
      "complementary",
      { name: "Selected habit" },
      { timeout: 10_000 }
    );
    expect(within(card).getByRole("heading", { name: "Read" })).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: /Workout/ }));
    expect(within(card).getByRole("heading", { name: "Workout" })).toBeInTheDocument();
    expect(within(card).getByText("Every day")).toBeInTheDocument();

    fireEvent.click(within(card).getByRole("button", { name: "Mark today as done" }));
    await waitFor(() =>
      expect(screen.getByRole("checkbox", { name: "Mark Workout as done" })).toBeChecked()
    );
    expect(within(card).getByRole("button", { name: "Undo today" })).toBeInTheDocument();
  });

  it("picks another day of the week and goes back to today", async () => {
    renderHome({ habits: [{ id: 1, name: "Read", color: "#3498db" }] });

    const days = await screen.findByRole("navigation", { name: "Days of the week" });
    const otherDay = within(days)
      .getAllByRole("button")
      .find(
        (button) =>
          button.getAttribute("aria-current") !== "date" && !button.hasAttribute("disabled")
      );

    if (!otherDay) return; // Monday: no earlier day in this week
    fireEvent.click(otherDay);

    expect(otherDay).toHaveAttribute("aria-pressed", "true");
    fireEvent.click(screen.getByRole("button", { name: "Back to today" }));
    expect(screen.queryByRole("button", { name: "Back to today" })).not.toBeInTheDocument();
  });

  describe("quit habits", () => {
    const quitSeed = (relapseToday: boolean): MockApiSeed => ({
      habits: [
        { id: 1, name: "Sugar", color: "#e74c3c", kind: "quit", startDate: addDays(today(), -5) },
        { id: 2, name: "Read", color: "#3498db" },
      ],
      logs: relapseToday ? [{ id: 1, habitId: 1, logDate: today() }] : [],
    });

    it("lists a clean quit habit as done, with days clean and a relapse toggle", async () => {
      renderHome(quitSeed(false));

      const check = await screen.findByRole(
        "checkbox",
        { name: "Mark a relapse on Sugar" },
        { timeout: 10_000 }
      );
      expect(check).not.toBeChecked();
      expect(screen.getByText("6 days clean")).toBeInTheDocument();
      // Clean counts as done; Read is still pending
      expect(screen.getByText("1/2 done")).toBeInTheDocument();
      expect(screen.getByRole("checkbox", { name: "Mark Read as done" })).not.toBeChecked();
    });

    it("logs a relapse and undoes it", async () => {
      const { state } = renderHome(quitSeed(false));

      fireEvent.click(
        await screen.findByRole(
          "checkbox",
          { name: "Mark a relapse on Sugar" },
          { timeout: 10_000 }
        )
      );

      await waitFor(() =>
        expect(screen.getByRole("checkbox", { name: "Mark a relapse on Sugar" })).toBeChecked()
      );
      expect(state.logs.some((log) => log.habitId === 1 && log.logDate === today())).toBe(true);
      expect(screen.getByText("0 days clean")).toBeInTheDocument();
      expect(screen.getByText("0/2 done")).toBeInTheDocument();

      fireEvent.click(screen.getByRole("checkbox", { name: "Mark a relapse on Sugar" }));
      await waitFor(() =>
        expect(screen.getByRole("checkbox", { name: "Mark a relapse on Sugar" })).not.toBeChecked()
      );
    });

    it("words the side card action as a relapse", async () => {
      renderHome(quitSeed(false));

      expect(
        await screen.findByRole("button", { name: "I relapsed today" }, { timeout: 10_000 })
      ).toBeInTheDocument();
      expect(screen.getByText("Clean (days)")).toBeInTheDocument();
    });
  });
});
