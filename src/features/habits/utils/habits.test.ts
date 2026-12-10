import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  addDays,
  formatDate,
  getMonthDays,
  getWeekDays,
  getWeekdaysFrom,
  hasAnyLog,
  isLogged,
  today,
} from "./habits";
import { WeekStart, type LogEntry } from "@/features/habits/models";

const log = (habitId: number, logDate: string): LogEntry => ({
  id: habitId * 1000 + Number(logDate.slice(-2)),
  clientId: `log-${habitId}-${logDate}`,
  habitId,
  logDate,
  createdAt: "2026-01-01T00:00:00.000000Z",
  updatedAt: "2026-01-01T00:00:00.000000Z",
});

describe("habits utils", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date(2026, 2, 6, 12, 0, 0));
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("smoke: module helpers can be called", () => {
    expect(formatDate(new Date(2026, 2, 6, 0, 30))).toBe("2026-03-06");
    expect(today()).toBe("2026-03-06");
  });

  it("checks habit logs by habit and date", () => {
    const logs: LogEntry[] = [log(1, "2026-03-06"), log(2, "2026-03-05")];

    expect(isLogged(logs, 1, "2026-03-06")).toBe(true);
    expect(isLogged(logs, 1, "2026-03-05")).toBe(false);
    expect(hasAnyLog(logs, "2026-03-05")).toBe(true);
    expect(hasAnyLog(logs, "2026-03-04")).toBe(false);
  });

  it("shifts days across months and returns the Monday-first week", () => {
    expect(addDays("2026-02-28", 1)).toBe("2026-03-01");
    expect(addDays("2026-03-01", -1)).toBe("2026-02-28");
    // 2026-03-06 is a Friday
    expect(getWeekDays("2026-03-06", WeekStart.Monday)).toEqual([
      "2026-03-02",
      "2026-03-03",
      "2026-03-04",
      "2026-03-05",
      "2026-03-06",
      "2026-03-07",
      "2026-03-08",
    ]);
  });

  it("returns the Sunday-first week, the default", () => {
    const sunday = [
      "2026-03-01",
      "2026-03-02",
      "2026-03-03",
      "2026-03-04",
      "2026-03-05",
      "2026-03-06",
      "2026-03-07",
    ];
    expect(getWeekDays("2026-03-06")).toEqual(sunday);
    // a Sunday opens its own week; a Saturday closes it
    expect(getWeekDays("2026-03-01", WeekStart.Sunday)).toEqual(sunday);
    expect(getWeekDays("2026-03-07", WeekStart.Sunday)).toEqual(sunday);
    expect(getWeekDays("2026-03-01", WeekStart.Monday)[0]).toBe("2026-02-23");
  });

  it("orders the weekdays from the week start", () => {
    expect(getWeekdaysFrom(WeekStart.Monday)).toEqual([
      "mon",
      "tue",
      "wed",
      "thu",
      "fri",
      "sat",
      "sun",
    ]);
    expect(getWeekdaysFrom(WeekStart.Sunday)).toEqual([
      "sun",
      "mon",
      "tue",
      "wed",
      "thu",
      "fri",
      "sat",
    ]);
  });

  it("returns all days for a month", () => {
    const februaryLeapYearDays = getMonthDays(2024, 1);

    expect(februaryLeapYearDays).toHaveLength(29);
    expect(februaryLeapYearDays[0].getDate()).toBe(1);
    expect(februaryLeapYearDays[28].getDate()).toBe(29);
  });
});
