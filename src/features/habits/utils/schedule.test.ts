import { describe, expect, it } from "vitest";
import type { Habit, LogEntry } from "../models";
import { countWeekdays, decodeWeekdaysMin, encodeWeekdaysMin } from "./frequency";
import {
  getHabitBestStreak,
  getHabitStreak,
  getWeekdaysMinStreak,
  isDue,
  isEnded,
  lastCountedDay,
} from "./schedule";
import { getActiveHabits } from "./habits";

const habit = (extra: Partial<Habit> = {}): Habit => ({
  id: 1,
  clientId: "c-1",
  name: "Run",
  color: "#2ecc71",
  kind: "build",
  frequency: "daily",
  frequencyValue: 0,
  startDate: "2026-01-05",
  createdAt: "",
  updatedAt: "",
  ...extra,
});

const logsOf = (days: string[]): LogEntry[] =>
  days.map((logDate, index) => ({
    id: index,
    clientId: `l-${index}`,
    habitId: 1,
    logDate,
    createdAt: "",
    updatedAt: "",
  }));

const MON_WED_FRI = 0b0010101;

describe("weekdays_min encoding", () => {
  it("packs the weekday mask and the times as mask + times x 128", () => {
    expect(encodeWeekdaysMin(MON_WED_FRI, 2)).toBe(21 + 256);
    expect(decodeWeekdaysMin(21 + 256)).toEqual({ mask: MON_WED_FRI, times: 2 });
  });

  it("round-trips every mask and times", () => {
    for (let mask = 1; mask < 128; mask += 7) {
      for (let times = 1; times <= 7; times++) {
        expect(decodeWeekdaysMin(encodeWeekdaysMin(mask, times))).toEqual({ mask, times });
      }
    }
  });

  it("counts the days in a mask", () => {
    expect(countWeekdays(MON_WED_FRI)).toBe(3);
    expect(countWeekdays(0b1111111)).toBe(7);
  });
});

describe("endDate", () => {
  it("counts the end day (inclusive) and nothing after it", () => {
    const h = habit({ endDate: "2026-01-10" });
    expect(getActiveHabits([h], "2026-01-10")).toHaveLength(1);
    expect(getActiveHabits([h], "2026-01-11")).toHaveLength(0);
    expect(getActiveHabits([h], "2026-01-04")).toHaveLength(0);
    expect(isEnded(h, "2026-01-10")).toBe(false);
    expect(isEnded(h, "2026-01-11")).toBe(true);
    expect(getActiveHabits([habit({ endDate: null })], "2030-01-01")).toHaveLength(1);
  });

  it("is not due after the end day", () => {
    const h = habit({ endDate: "2026-01-10" });
    expect(isDue(h, new Set(), "2026-01-10")).toBe(true);
    expect(isDue(h, new Set(), "2026-01-11")).toBe(false);
  });

  it("freezes the streak at the end day", () => {
    const h = habit({ endDate: "2026-01-10" });
    const logs = logsOf(["2026-01-08", "2026-01-09", "2026-01-10"]);
    expect(lastCountedDay(h, "2026-02-01")).toBe("2026-01-10");
    expect(getHabitStreak(h, logs, "2026-02-01")).toBe(3);
    expect(getHabitStreak(habit(), logs, "2026-02-01")).toBe(0);
  });
});

describe("isDue", () => {
  it("is due on the chosen weekdays", () => {
    const h = habit({ frequency: "weekdays", frequencyValue: MON_WED_FRI });
    expect(isDue(h, new Set(), "2026-01-05")).toBe(true); // Monday
    expect(isDue(h, new Set(), "2026-01-06")).toBe(false); // Tuesday
  });

  it("is never due for flexible habits unless already logged", () => {
    const h = habit({
      frequency: "weekdays_min",
      frequencyValue: encodeWeekdaysMin(MON_WED_FRI, 2),
    });
    expect(isDue(h, new Set(), "2026-01-05")).toBe(false);
    expect(isDue(h, new Set(["2026-01-05"]), "2026-01-05")).toBe(true);
  });
});

describe("weekdays_min streak", () => {
  // At least 2 of Mon/Wed/Fri each week; weeks start Mondays (2026-01-05, 01-12, 01-19)
  const h = habit({ frequency: "weekdays_min", frequencyValue: encodeWeekdaysMin(MON_WED_FRI, 2) });

  it("counts weeks in a row that reached the minimum", () => {
    const logs = logsOf(["2026-01-05", "2026-01-07", "2026-01-12", "2026-01-14", "2026-01-16"]);
    expect(getHabitStreak(h, logs, "2026-01-18")).toBe(2);
    expect(getHabitBestStreak(h, logs, "2026-01-18")).toBe(2);
  });

  it("ignores days outside the chosen weekdays", () => {
    const logs = logsOf(["2026-01-05", "2026-01-06"]); // Mon + Tue: only one counts
    expect(getHabitStreak(h, logs, "2026-01-11")).toBe(0);
  });

  it("keeps the previous weeks alive while the current one is open", () => {
    const logs = logsOf(["2026-01-05", "2026-01-07", "2026-01-12"]);
    expect(getHabitStreak(h, logs, "2026-01-14")).toBe(1);
  });

  it("breaks on a missed week and keeps the best run", () => {
    const logs = logsOf([
      "2026-01-05",
      "2026-01-07",
      "2026-01-12",
      "2026-01-14",
      "2026-01-26",
      "2026-01-28",
    ]);
    const { current, best } = getWeekdaysMinStreak(
      h,
      new Set(logs.map((l) => l.logDate)),
      "2026-01-30"
    );
    expect(current).toBe(1);
    expect(best).toBe(2);
  });

  it("freezes at the end day", () => {
    const ended = habit({ ...h, endDate: "2026-01-18" });
    const logs = logsOf(["2026-01-05", "2026-01-07", "2026-01-12", "2026-01-14"]);
    expect(getHabitStreak(ended, logs, "2026-03-01")).toBe(2);
  });
});
