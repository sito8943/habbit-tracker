import { fireEvent, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { MemoryRouter } from "react-router";
import Calendar from "./Calendar";
import { createMockApi, type MockApiSeed } from "@/test/mockApi";
import { renderWithProviders } from "@/test/renderWithProviders";

const renderCalendar = (seed: MockApiSeed = {}) => {
  const { apiManager } = createMockApi(seed);
  return renderWithProviders(
    <MemoryRouter>
      <Calendar />
    </MemoryRouter>,
    { apiManager }
  );
};

const dayButton = (name: RegExp) => screen.getByRole("button", { name });

describe("Calendar view", () => {
  beforeEach(() => {
    // Only Date: React Query keeps its real timers
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(new Date(2026, 11, 4, 12, 0, 0));
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("shows the current month, Sunday first by default, with today selected", async () => {
    renderCalendar({ habits: [{ id: 1, name: "Read", color: "#3498db" }] });

    expect(screen.getByRole("heading", { level: 1, name: "December 2026" })).toBeInTheDocument();
    expect(screen.getAllByText(/^(Mon|Tue|Wed|Thu|Fri|Sat|Sun)$/)[0]).toHaveTextContent("Sun");
    const todayCell = await screen.findByRole("button", {
      name: /Friday, December 4.*0 of 1 done/,
    });
    expect(todayCell).toHaveAttribute("aria-pressed", "true");
    expect(todayCell).toHaveAttribute("aria-current", "date");
    expect(dayButton(/Saturday, December 5/)).toBeDisabled();
  });

  it("logs a habit on a past day picked in the grid", async () => {
    renderCalendar({
      habits: [
        { id: 1, name: "Read", color: "#3498db" },
        { id: 2, name: "Run", color: "#2ecc71" },
      ],
      logs: [{ id: 1, habitId: 1, logDate: "2026-12-02" }],
    });

    fireEvent.click(await screen.findByRole("button", { name: /December 2.*1 of 2 done/ }));

    const panel = screen.getByRole("complementary", { name: "Selected day" });
    expect(within(panel).getByRole("heading", { name: "December 2" })).toBeInTheDocument();
    expect(within(panel).getByText("1/2")).toBeInTheDocument();
    expect(
      within(panel).getByText("Changes to past days update your streaks.")
    ).toBeInTheDocument();

    fireEvent.click(within(panel).getByRole("checkbox", { name: "Mark Run as done" }));

    expect(await within(panel).findByText("2/2")).toBeInTheDocument();
    expect(within(panel).getByText("Every habit done")).toBeInTheDocument();
    expect(dayButton(/December 2.*2 of 2 done/)).toBeInTheDocument();
  });

  it("moves between months and comes back to today", () => {
    renderCalendar();

    fireEvent.click(screen.getByRole("button", { name: "Previous month" }));
    expect(screen.getByRole("heading", { level: 1, name: "November 2026" })).toBeInTheDocument();
    fireEvent.click(dayButton(/November 10/));

    fireEvent.click(screen.getByRole("button", { name: "Next month" }));
    fireEvent.click(screen.getByRole("button", { name: "Next month" }));
    expect(screen.getByRole("heading", { level: 1, name: "January 2027" })).toBeInTheDocument();
    expect(dayButton(/January 1, upcoming/)).toBeDisabled();

    fireEvent.click(screen.getByRole("button", { name: "Today" }));
    expect(screen.getByRole("heading", { level: 1, name: "December 2026" })).toBeInTheDocument();
    expect(dayButton(/December 4/)).toHaveAttribute("aria-pressed", "true");
  });

  it("counts a clean quit day as done and a relapse day as not done", async () => {
    renderCalendar({
      habits: [
        { id: 1, name: "Sugar", color: "#e74c3c", kind: "quit", startDate: "2026-11-20" },
        { id: 2, name: "Read", color: "#3498db", startDate: "2026-11-20" },
      ],
      logs: [
        { id: 1, habitId: 1, logDate: "2026-12-02" },
        { id: 2, habitId: 2, logDate: "2026-12-02" },
        { id: 3, habitId: 2, logDate: "2026-12-03" },
      ],
    });

    // Dec 2: relapse + Read done = 1 of 2. Dec 3: clean + Read done = 2 of 2
    expect(
      await screen.findByRole("button", { name: /December 2.*1 of 2 done/ })
    ).toBeInTheDocument();
    expect(dayButton(/December 3,.*2 of 2 done/)).toBeInTheDocument();

    fireEvent.click(dayButton(/December 2.*1 of 2 done/));
    const panel = screen.getByRole("complementary", { name: "Selected day" });
    expect(within(panel).getByText("1/2")).toBeInTheDocument();
    expect(within(panel).getByRole("checkbox", { name: "Mark a relapse on Sugar" })).toBeChecked();

    fireEvent.click(dayButton(/December 3,/));
    expect(within(panel).getByText("2/2")).toBeInTheDocument();
    expect(
      within(panel).getByRole("checkbox", { name: "Mark a relapse on Sugar" })
    ).not.toBeChecked();
  });

  it("lists what is open that day and counts what is due, like the day cell", async () => {
    renderCalendar({
      habits: [
        { id: 1, name: "Daily", color: "#3498db", startDate: "2026-11-20" },
        // Mondays only: not for Wednesday, December 2
        {
          id: 2,
          name: "Mondays",
          color: "#3498db",
          startDate: "2026-11-20",
          frequency: "weekdays",
          frequencyValue: 1,
        },
        // Once a week and still to do that week: listed, but not due
        {
          id: 3,
          name: "Open week",
          color: "#3498db",
          startDate: "2026-11-20",
          frequency: "week",
          frequencyValue: 1,
        },
        // Once a week and done on Tuesday: its quota is met on Wednesday
        {
          id: 4,
          name: "Met week",
          color: "#3498db",
          startDate: "2026-11-20",
          frequency: "week",
          frequencyValue: 1,
        },
        // Not started yet
        { id: 5, name: "Later", color: "#3498db", startDate: "2026-12-20" },
      ],
      logs: [
        { id: 1, habitId: 1, logDate: "2026-12-02" },
        { id: 2, habitId: 4, logDate: "2026-12-01" },
      ],
    });

    fireEvent.click(await screen.findByRole("button", { name: /December 2.*1 of 1 done/ }));

    const panel = screen.getByRole("complementary", { name: "Selected day" });
    expect(within(panel).getByText("1/1")).toBeInTheDocument();
    const listed = within(panel)
      .getAllByRole("checkbox")
      .map((box) => box.getAttribute("aria-label"));
    expect(listed).toEqual(["Mark Daily as done", "Mark Open week as done"]);
  });

  it("opens the new habit dialog from the floating button", async () => {
    renderCalendar({ habits: [{ id: 1, name: "Read", color: "#3498db" }] });

    fireEvent.click(await screen.findByRole("button", { name: "New habit" }));

    const dialog = await screen.findByRole("dialog", { name: "New habit" });
    expect(within(dialog).getByLabelText("Name")).toBeInTheDocument();
  });
});
