import { screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { MemoryRouter, Route, Routes } from "react-router";
import HabitDetail from "./HabitDetail";
import { createMockApi, type MockApiSeed } from "@/test/mockApi";
import { renderWithProviders } from "@/test/renderWithProviders";
import { AppRoute } from "@/shared/utils/routes";
import { DEFAULT_WEEK_START, HabitFrequency, HabitKind } from "@/features/habits/models";
import { encodeWeekdaysMin } from "@/features/habits/utils/frequency";
import { addDays, getWeekDays, parseDate, today } from "@/features/habits/utils/habits";
import { formatShortDate } from "@/features/habits/hooks/useHabitDetail/utils";

const TIMEOUT = { timeout: 10_000 };

const renderDetail = async (seed: MockApiSeed) => {
  const api = createMockApi(seed);
  renderWithProviders(
    <MemoryRouter initialEntries={["/habits/1"]}>
      <Routes>
        <Route path={AppRoute.Home} element={<p>Today view</p>} />
        <Route path={AppRoute.HabitDetail} element={<HabitDetail />} />
      </Routes>
    </MemoryRouter>,
    { apiManager: api.apiManager }
  );
  await screen.findByRole("heading", { level: 1 }, TIMEOUT);
  return api;
};

const weekdayBit = (day: string): number => 1 << ((parseDate(day).getDay() + 6) % 7);

const logsOn = (...days: string[]) =>
  days.map((logDate, index) => ({ id: index + 1, habitId: 1, logDate }));

/** Text of a stat card, e.g. "Streak2Days" */
const stat = (label: string): HTMLElement =>
  screen.getByText(label, { selector: "dt" }).closest(".habit-detail__stat") as HTMLElement;

const base = { id: 1, name: "Habit", color: "#3498db" };

describe("HabitDetail streaks stay alive until today ends", () => {
  it("daily: yesterday's run shows with today not logged", async () => {
    const day = today();
    await renderDetail({
      habits: [base],
      logs: logsOn(addDays(day, -1), addDays(day, -2), addDays(day, -3)),
    });
    expect(stat("Streak")).toHaveTextContent("3");
    expect(stat("Streak")).toHaveTextContent("days");
    expect(stat("Best streak")).toHaveTextContent("3");
  });

  it("scheduled weekdays: counts the scheduled days done before today", async () => {
    const day = today();
    const mask = weekdayBit(day) | weekdayBit(addDays(day, -1)) | weekdayBit(addDays(day, -2));
    await renderDetail({
      habits: [{ ...base, frequency: HabitFrequency.Weekdays, frequencyValue: mask }],
      logs: logsOn(addDays(day, -1), addDays(day, -2)),
    });
    expect(stat("Streak")).toHaveTextContent("2");
  });

  it("interval: alive while the next one is not overdue", async () => {
    const day = today();
    await renderDetail({
      habits: [{ ...base, frequency: HabitFrequency.Interval, frequencyValue: 2 }],
      logs: logsOn(addDays(day, -1), addDays(day, -3)),
    });
    expect(stat("Streak")).toHaveTextContent("2");
    expect(stat("Streak")).toHaveTextContent("times");
  });

  it("times per week: the previous weeks still count while this one is open", async () => {
    const lastWeek = getWeekDays(addDays(today(), -7), DEFAULT_WEEK_START);
    await renderDetail({
      habits: [{ ...base, frequency: HabitFrequency.Week, frequencyValue: 2 }],
      logs: logsOn(lastWeek[0], lastWeek[1]),
    });
    expect(stat("Streak")).toHaveTextContent("1");
    expect(stat("Streak")).toHaveTextContent("week");
  });

  it("times per month: the previous month still counts", async () => {
    const day = today();
    const previous = addDays(`${day.slice(0, 8)}01`, -1);
    await renderDetail({
      habits: [{ ...base, frequency: HabitFrequency.Month, frequencyValue: 1 }],
      logs: logsOn(previous),
    });
    expect(stat("Streak")).toHaveTextContent("1");
    expect(stat("Streak")).toHaveTextContent("month");
  });

  it("is over once a scheduled day was missed", async () => {
    const day = today();
    await renderDetail({ habits: [base], logs: logsOn(addDays(day, -2), addDays(day, -3)) });
    expect(stat("Streak")).toHaveTextContent("0");
    expect(stat("Best streak")).toHaveTextContent("2");
  });
});

describe("HabitDetail next due", () => {
  it("says Today for a daily habit not done yet, then Tomorrow", async () => {
    await renderDetail({ habits: [base] });
    expect(screen.getByText("Next")).toBeInTheDocument();
    expect(screen.getByText("Today")).toBeInTheDocument();
  });

  it("says Tomorrow once today is done, with the habit's time", async () => {
    await renderDetail({ habits: [{ ...base, time: "08:00" }], logs: logsOn(today()) });
    expect(screen.getByText("Tomorrow · 08:00")).toBeInTheDocument();
  });

  it("names the weekday and date when it is further away", async () => {
    const day = today();
    const target = addDays(day, 3);
    await renderDetail({
      habits: [{ ...base, frequency: HabitFrequency.Weekdays, frequencyValue: weekdayBit(target) }],
    });
    expect(screen.getByText(formatShortDate(target, "en"))).toBeInTheDocument();
  });

  it("is hidden for a quit habit", async () => {
    await renderDetail({ habits: [{ ...base, kind: HabitKind.Quit }] });
    expect(screen.queryByText("Next")).not.toBeInTheDocument();
  });
});

describe("HabitDetail period progress", () => {
  const bar = () => screen.getByRole("progressbar", { name: "Progress this period" });

  it("times per week: done / target and the bar", async () => {
    const days = getWeekDays(today(), DEFAULT_WEEK_START).filter((d) => d <= today());
    const done = Math.min(2, days.length);
    await renderDetail({
      habits: [{ ...base, frequency: HabitFrequency.Week, frequencyValue: 3 }],
      logs: logsOn(...days.slice(0, done)),
    });
    expect(screen.getByText(`${done}/3 this week`)).toBeInTheDocument();
    expect(bar()).toHaveAttribute("aria-valuenow", String(done));
    expect(bar()).toHaveAttribute("aria-valuemax", "3");
    expect(bar().firstElementChild).toHaveStyle({
      "--period-fill": `${Math.round((done / 3) * 100)}%`,
    });
  });

  it("times per month", async () => {
    await renderDetail({
      habits: [{ ...base, frequency: HabitFrequency.Month, frequencyValue: 4 }],
      logs: logsOn(today()),
    });
    expect(screen.getByText("1/4 this month")).toBeInTheDocument();
    expect(bar().firstElementChild).toHaveStyle({ "--period-fill": "25%" });
  });

  it("at least N of the chosen weekdays", async () => {
    await renderDetail({
      habits: [
        {
          ...base,
          frequency: HabitFrequency.WeekdaysMin,
          frequencyValue: encodeWeekdaysMin(127, 2),
        },
      ],
      logs: logsOn(today()),
    });
    expect(screen.getByText("1/2 this week")).toBeInTheDocument();
    expect(bar().firstElementChild).toHaveStyle({ "--period-fill": "50%" });
  });

  it.each([
    ["daily", { frequency: HabitFrequency.Daily }],
    ["scheduled weekdays", { frequency: HabitFrequency.Weekdays, frequencyValue: 31 }],
    ["interval", { frequency: HabitFrequency.Interval, frequencyValue: 3 }],
    ["quit", { kind: HabitKind.Quit }],
  ])("is hidden for %s habits", async (_name, extra) => {
    await renderDetail({ habits: [{ ...base, ...extra }] });
    expect(screen.queryByRole("progressbar", { name: "Progress this period" })).toBeNull();
  });
});

describe("HabitDetail quit, ended and no goal", () => {
  it("quit: clean days and best, no next day", async () => {
    const day = today();
    await renderDetail({
      habits: [{ ...base, kind: HabitKind.Quit, startDate: addDays(day, -9) }],
      logs: logsOn(addDays(day, -4)),
    });
    expect(stat("Clean")).toHaveTextContent("4");
    expect(stat("Best streak")).toHaveTextContent("5");
    expect(screen.queryByText("Next")).not.toBeInTheDocument();
  });

  it("shows the end date while it is still ahead", async () => {
    await renderDetail({ habits: [{ ...base, endDate: addDays(today(), 5) }] });
    expect(screen.getByText("End date")).toBeInTheDocument();
    expect(screen.queryByText("Ended")).not.toBeInTheDocument();
    expect(screen.getByText("Today")).toBeInTheDocument();
  });

  it("ended: labelled Ended, streak frozen, no next day or period", async () => {
    const day = today();
    const end = addDays(day, -5);
    await renderDetail({
      habits: [
        { ...base, endDate: end, frequency: HabitFrequency.Daily },
        { id: 2, name: "Other", color: "#000000" },
      ],
      logs: logsOn(addDays(end, -1), end),
    });
    expect(screen.getByText("Ended")).toBeInTheDocument();
    expect(stat("Streak")).toHaveTextContent("2");
    expect(screen.queryByText("Next")).not.toBeInTheDocument();
    expect(screen.queryByRole("progressbar")).toBeNull();
  });

  it("ended times-per-week habit has no period bar", async () => {
    await renderDetail({
      habits: [
        {
          ...base,
          frequency: HabitFrequency.Week,
          frequencyValue: 3,
          endDate: addDays(today(), -10),
        },
      ],
    });
    expect(screen.getByText("Ended")).toBeInTheDocument();
    expect(screen.queryByRole("progressbar")).toBeNull();
  });

  it("without a goal there is no goal card", async () => {
    await renderDetail({ habits: [base] });
    expect(screen.queryByText("Goal")).not.toBeInTheDocument();
  });
});
