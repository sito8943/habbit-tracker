import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { formatDate, getMonthDays, getStreak, hasAnyLog, isLogged, today } from "./habits";
import type { LogEntry } from "../models";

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

  it("returns zero streak when today is not logged", () => {
    const logs: LogEntry[] = [log(1, "2026-03-05"), log(1, "2026-03-04")];

    expect(getStreak(logs, 1)).toBe(0);
  });

  it("returns all days for a month", () => {
    const februaryLeapYearDays = getMonthDays(2024, 1);

    expect(februaryLeapYearDays).toHaveLength(29);
    expect(februaryLeapYearDays[0].getDate()).toBe(1);
    expect(februaryLeapYearDays[28].getDate()).toBe(29);
  });
});
