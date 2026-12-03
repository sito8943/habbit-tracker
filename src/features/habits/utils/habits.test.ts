import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  addDays,
  formatDate,
  getBestStreak,
  getCompletion,
  getMonthDays,
  getPerfectDaysStreak,
  getStreak,
  getWeekDays,
  hasAnyLog,
  isLogged,
  today,
} from "./habits";
import type { Habit, LogEntry } from "../models";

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

  it("computes streak for consecutive days ending today", () => {
    const logs: LogEntry[] = [
      log(1, "2026-03-06"),
      log(1, "2026-03-05"),
      log(1, "2026-03-04"),
      log(2, "2026-03-06"),
    ];

    expect(getStreak(logs, 1)).toBe(3);
  });

  it("keeps the streak alive while today is still open", () => {
    const logs: LogEntry[] = [log(1, "2026-03-05"), log(1, "2026-03-04")];

    expect(getStreak(logs, 1)).toBe(2);
  });

  it("returns zero streak when yesterday and today are not logged", () => {
    const logs: LogEntry[] = [log(1, "2026-03-04"), log(1, "2026-03-03")];

    expect(getStreak(logs, 1)).toBe(0);
  });

  it("finds the longest run of logged days", () => {
    const logs: LogEntry[] = [
      log(1, "2026-02-27"),
      log(1, "2026-02-28"),
      log(1, "2026-03-01"),
      log(1, "2026-03-05"),
      log(1, "2026-03-06"),
    ];

    expect(getBestStreak(logs, 1)).toBe(3);
    expect(getBestStreak([], 1)).toBe(0);
  });

  it("shifts days across months and returns the Monday-first week", () => {
    expect(addDays("2026-02-28", 1)).toBe("2026-03-01");
    expect(addDays("2026-03-01", -1)).toBe("2026-02-28");
    // 2026-03-06 is a Friday
    expect(getWeekDays("2026-03-06")).toEqual([
      "2026-03-02",
      "2026-03-03",
      "2026-03-04",
      "2026-03-05",
      "2026-03-06",
      "2026-03-07",
      "2026-03-08",
    ]);
  });

  it("measures completion over habits that had started, and the perfect-days streak", () => {
    const habit = (id: number, startDate: string) => ({ id, startDate }) as Habit;
    const habits = [habit(1, "2026-03-01"), habit(2, "2026-03-05")];
    const logs: LogEntry[] = [log(1, "2026-03-04"), log(1, "2026-03-05"), log(2, "2026-03-05")];

    expect(getCompletion(habits, logs, "2026-03-04")).toBe(1);
    expect(getCompletion(habits, logs, "2026-03-06")).toBe(0);
    expect(getCompletion(habits, logs, "2026-02-01")).toBe(0);
    // Today (03-06) is still open; 03-05 and 03-04 were perfect, 03-03 was not
    expect(getPerfectDaysStreak(habits, logs)).toBe(2);
  });

  it("returns all days for a month", () => {
    const februaryLeapYearDays = getMonthDays(2024, 1);

    expect(februaryLeapYearDays).toHaveLength(29);
    expect(februaryLeapYearDays[0].getDate()).toBe(1);
    expect(februaryLeapYearDays[28].getDate()).toBe(29);
  });
});
