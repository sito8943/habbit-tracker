import { fireEvent, screen, waitFor, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { HabitList } from ".";
import { createMockApi } from "@/test/mockApi";
import { renderWithProviders } from "@/test/renderWithProviders";

describe("HabitList", () => {
  it("renders without crashing", async () => {
    const { apiManager } = createMockApi({
      habits: [{ id: 1, name: "Read", color: "#3498db" }],
    });

    renderWithProviders(<HabitList onNewHabit={() => {}} />, { apiManager });

    await waitFor(() => expect(screen.getByText("Read")).toBeInTheDocument());
    expect(screen.getByRole("checkbox", { name: "Mark Read as done" })).not.toBeChecked();
    expect(screen.getByText("No streak yet")).toBeInTheDocument();
  });

  it("shows the category chip of a categorized habit only, when not grouped", async () => {
    localStorage.setItem("habit-list-options", JSON.stringify({ groupByCategory: false }));
    const { apiManager } = createMockApi({
      categories: [{ id: 1, name: "Health", color: "#2ecc71", icon: "heart-pulse" }],
      habits: [
        { id: 1, name: "Run", color: "#3498db", categoryId: 1 },
        { id: 2, name: "Read", color: "#3498db" },
        { id: 3, name: "Paint", color: "#3498db", categoryId: 99 },
      ],
    });

    renderWithProviders(<HabitList onNewHabit={() => {}} />, { apiManager });

    const chip = await screen.findByText("Health");
    expect(screen.getAllByText("Health")).toHaveLength(1);
    expect(chip.closest("li")).toHaveTextContent("Run");
    expect(screen.getByText("Read").closest("li")).not.toHaveTextContent("Health");
    expect(screen.getByText("Paint").closest("li")).not.toHaveTextContent("Health");
  });

  it("shows each habit's icon, or its first letter for none or an unknown name", async () => {
    const { apiManager } = createMockApi({
      habits: [
        { id: 1, name: "Gym", color: "#3498db", icon: "dumbbell" },
        { id: 2, name: "Read", color: "#3498db" },
        { id: 3, name: "Paint", color: "#3498db", icon: "some-future-icon" },
      ],
    });

    renderWithProviders(<HabitList onNewHabit={() => {}} />, { apiManager });

    const tileOf = async (name: string) =>
      (await screen.findByText(name)).closest("li")?.querySelector(".habit-tile");
    expect((await tileOf("Gym"))?.querySelector("svg")).toHaveAttribute("data-icon", "dumbbell");
    expect((await tileOf("Read"))?.querySelector("svg")).toBeNull();
    expect(await tileOf("Read")).toHaveTextContent("R");
    expect(await tileOf("Paint")).toHaveTextContent("P");
  });

  describe("options", () => {
    beforeEach(() => {
      // Friday, December 4 2026; only Date, React Query keeps its real timers
      vi.useFakeTimers({ toFake: ["Date"] });
      vi.setSystemTime(new Date(2026, 11, 4, 12, 0, 0));
    });

    afterEach(() => {
      vi.useRealTimers();
    });

    const rowNames = () =>
      Array.from(document.querySelectorAll(".habit-row__name")).map((node) => node.textContent);

    const pickOption = (menu: string, option: string) => {
      fireEvent.click(screen.getByRole("button", { name: /Sort and filter/ }));
      fireEvent.click(screen.getByRole("menuitem", { name: menu }));
      fireEvent.click(screen.getByRole("menuitemcheckbox", { name: option }));
    };

    it("lists the habits open that day and the rest under Other days", async () => {
      const { apiManager } = createMockApi({
        habits: [
          { id: 1, name: "Daily", color: "#3498db" },
          // Mondays only
          { id: 2, name: "Mondays", color: "#3498db", frequency: "weekdays", frequencyValue: 1 },
          // Once a week, quota still open
          { id: 3, name: "Open week", color: "#3498db", frequency: "week", frequencyValue: 1 },
          // Once a week, already met on Wednesday
          { id: 4, name: "Met week", color: "#3498db", frequency: "week", frequencyValue: 1 },
          { id: 5, name: "Over", color: "#3498db", endDate: "2026-11-30" },
        ],
        logs: [{ id: 1, habitId: 4, logDate: "2026-12-02" }],
      });

      renderWithProviders(<HabitList onNewHabit={() => {}} />, { apiManager });

      await screen.findByText("Daily");
      const others = screen.getByRole("heading", { name: "Other days" })
        .parentElement as HTMLElement;
      expect(rowNames()).toEqual(["Daily", "Open week", "Mondays", "Met week", "Over"]);
      expect(within(others).getAllByRole("listitem")).toHaveLength(3);
      expect(within(others).queryByText("Open week")).not.toBeInTheDocument();
    });

    it("keeps a flexible habit done that day among the day's habits", async () => {
      const { apiManager } = createMockApi({
        habits: [{ id: 1, name: "Week", color: "#3498db", frequency: "week", frequencyValue: 1 }],
        logs: [{ id: 1, habitId: 1, logDate: "2026-12-04" }],
      });

      renderWithProviders(<HabitList onNewHabit={() => {}} />, { apiManager });

      await screen.findByText("Week");
      expect(screen.queryByRole("heading", { name: "Other days" })).not.toBeInTheDocument();
    });

    it("says nothing is due when every habit is for other days", async () => {
      const { apiManager } = createMockApi({
        habits: [
          { id: 1, name: "Mondays", color: "#3498db", frequency: "weekdays", frequencyValue: 1 },
        ],
      });

      renderWithProviders(<HabitList onNewHabit={() => {}} />, { apiManager });

      expect(await screen.findByText("Nothing due this day.")).toBeInTheDocument();
      expect(screen.getByText("Mondays")).toBeInTheDocument();
    });

    it("sorts by name and remembers it", async () => {
      const seed = {
        habits: [
          { id: 1, name: "Walk", color: "#3498db" },
          { id: 2, name: "apple", color: "#3498db" },
          { id: 3, name: "Run", color: "#3498db" },
        ],
      };
      const first = renderWithProviders(<HabitList onNewHabit={() => {}} />, {
        apiManager: createMockApi(seed).apiManager,
      });
      await screen.findByText("Walk");
      expect(rowNames()).toEqual(["Walk", "apple", "Run"]);

      pickOption("Sort by", "Name");

      expect(rowNames()).toEqual(["apple", "Run", "Walk"]);
      expect(JSON.parse(localStorage.getItem("habit-list-options") ?? "{}")).toMatchObject({
        sort: "Name",
      });
      expect(screen.getByRole("button", { name: "Sort and filter" })).toBeInTheDocument();

      first.unmount();
      renderWithProviders(<HabitList onNewHabit={() => {}} />, {
        apiManager: createMockApi(seed).apiManager,
      });
      await screen.findByText("Walk");
      expect(rowNames()).toEqual(["apple", "Run", "Walk"]);
    });

    it("orders by time by default, timed habits first", async () => {
      const { apiManager } = createMockApi({
        habits: [
          { id: 1, name: "Untimed", color: "#3498db" },
          { id: 2, name: "Evening", color: "#3498db", time: "20:00" },
          { id: 3, name: "Morning", color: "#3498db", time: "07:00" },
        ],
      });

      renderWithProviders(<HabitList onNewHabit={() => {}} />, { apiManager });

      await screen.findByText("Untimed");
      expect(rowNames()).toEqual(["Morning", "Evening", "Untimed"]);
    });

    it("clears the filters from the no-match message", async () => {
      const { apiManager } = createMockApi({
        habits: [{ id: 1, name: "Read", color: "#3498db" }],
        logs: [],
      });
      renderWithProviders(<HabitList onNewHabit={() => {}} />, { apiManager });
      await screen.findByText("Read");

      pickOption("Status", "Done");
      expect(screen.getByText("No habits match the active filter.")).toBeInTheDocument();

      fireEvent.click(screen.getByRole("button", { name: "Clear filters" }));
      await waitFor(() => expect(rowNames()).toEqual(["Read"]));
      expect(screen.queryByText(/No habits match/)).not.toBeInTheDocument();
    });

    it("filters by status, shows the indicator and the empty state, and resets", async () => {
      const { apiManager } = createMockApi({
        habits: [
          { id: 1, name: "Read", color: "#3498db" },
          { id: 2, name: "Run", color: "#3498db" },
        ],
        logs: [{ id: 1, habitId: 1, logDate: "2026-12-04" }],
      });
      renderWithProviders(<HabitList onNewHabit={() => {}} />, { apiManager });
      await screen.findByText("Read");

      pickOption("Status", "Done");
      expect(rowNames()).toEqual(["Read"]);
      const button = screen.getByRole("button", { name: "Sort and filter, 1 filter on" });
      expect(button).toBeInTheDocument();

      fireEvent.click(button);
      fireEvent.click(screen.getByRole("menuitem", { name: "Frequency" }));
      fireEvent.click(screen.getByRole("menuitemcheckbox", { name: "Per month" }));
      expect(screen.getByText("No habits match the 2 active filters.")).toBeInTheDocument();
      expect(rowNames()).toEqual([]);
      expect(
        screen.getByRole("button", { name: "Sort and filter, 2 filters on" })
      ).toBeInTheDocument();

      fireEvent.click(screen.getByRole("menuitem", { name: "Reset" }));
      await waitFor(() => expect(rowNames()).toEqual(["Read", "Run"]));
      expect(screen.getByRole("button", { name: "Sort and filter" })).toBeInTheDocument();
    });

    it("groups by category in category order, no category last, and can turn it off", async () => {
      const { apiManager } = createMockApi({
        categories: [
          { id: 1, name: "Health", color: "#2ecc71" },
          { id: 2, name: "Mind", color: "#9b59b6" },
        ],
        habits: [
          { id: 1, name: "Loose", color: "#3498db" },
          { id: 2, name: "Think", color: "#3498db", categoryId: 2 },
          { id: 3, name: "Run", color: "#3498db", categoryId: 1 },
        ],
        logs: [{ id: 1, habitId: 3, logDate: "2026-12-04" }],
      });
      renderWithProviders(<HabitList onNewHabit={() => {}} />, { apiManager });
      await screen.findByText("Loose");

      const sections = () =>
        Array.from(document.querySelectorAll(".habit-list__group")).map((group) => ({
          head: group.querySelector(".habit-list__group-head")?.textContent,
          rows: Array.from(group.querySelectorAll(".habit-row__name")).map((n) => n.textContent),
        }));
      expect(sections()).toEqual([
        { head: "Health1/1", rows: ["Run"] },
        { head: "Mind0/1", rows: ["Think"] },
        { head: "No category0/1", rows: ["Loose"] },
      ]);

      fireEvent.click(screen.getByRole("button", { name: /Sort and filter/ }));
      fireEvent.click(screen.getByRole("menuitemcheckbox", { name: "Group by category" }));
      expect(rowNames()).toEqual(["Loose", "Think", "Run"]);
      expect(document.querySelector(".habit-list__group-head")).toBeNull();
    });

    it("ignores broken stored options", async () => {
      localStorage.setItem("habit-list-options", JSON.stringify({ sort: "Oldest", status: 3 }));
      const { apiManager } = createMockApi({
        habits: [{ id: 1, name: "Read", color: "#3498db" }],
      });

      renderWithProviders(<HabitList onNewHabit={() => {}} />, { apiManager });

      expect(await screen.findByText("Read")).toBeInTheDocument();
      expect(rowNames()).toEqual(["Read"]);
    });
  });
});
