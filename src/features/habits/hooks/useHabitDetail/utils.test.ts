import { describe, expect, it } from "vitest";
import i18n from "@/i18n";
import { WeekStart, type Habit } from "@/features/habits/models";
import { buildHabitHeat, getGoalProgress, getHabitSubtitle, getWeekdayBars } from "./utils";

const t = i18n.getFixedT("en", "habits");

// 2026-12-03 is a Thursday
const TODAY = "2026-12-03";

describe("buildHabitHeat", () => {
  it("fills whole weeks up to the current one and marks done days", () => {
    const cells = buildHabitHeat(
      (day) => ["2026-12-01", "2026-11-30"].includes(day),
      TODAY,
      2,
      WeekStart.Monday
    );

    expect(cells).toHaveLength(14);
    expect(cells[0].date).toBe("2026-11-23");
    expect(cells.find((c) => c.date === "2026-12-01")?.level).toBe(4);
    expect(cells.find((c) => c.date === "2026-12-02")?.level).toBe(0);
    expect(cells.find((c) => c.date === TODAY)?.isToday).toBe(true);
    expect(cells.filter((c) => c.isFuture).map((c) => c.date)).toEqual([
      "2026-12-04",
      "2026-12-05",
      "2026-12-06",
    ]);
  });
});

describe("buildHabitHeat with weeks from Sunday", () => {
  it("starts each column on Sunday", () => {
    const cells = buildHabitHeat(() => false, TODAY, 2, WeekStart.Sunday);

    expect(cells).toHaveLength(14);
    expect(cells[0].date).toBe("2026-11-22");
    expect(cells.filter((c) => c.isFuture).map((c) => c.date)).toEqual([
      "2026-12-04",
      "2026-12-05",
    ]);
  });
});

describe("getWeekdayBars", () => {
  it("counts days per weekday inside the window and scales to the busiest", () => {
    const bars = getWeekdayBars(
      new Set(["2026-12-01", "2026-11-24", "2026-11-26", "2026-01-06"]),
      TODAY,
      2,
      t
    );

    expect(bars.map((b) => b.count)).toEqual([0, 2, 0, 1, 0, 0, 0]);
    expect(bars.map((b) => b.percent)).toEqual([0, 100, 0, 50, 0, 0, 0]);
    expect(bars.find((b) => b.isToday)?.label).toBe("Thu");
  });

  it("keeps every bar at 0 with no days done", () => {
    expect(getWeekdayBars(new Set(), TODAY, 12, t).every((b) => b.percent === 0)).toBe(true);
  });
});

describe("getGoalProgress", () => {
  it("returns null without a goal", () => {
    expect(getGoalProgress(undefined, 4)).toBeNull();
    expect(getGoalProgress(0, 4)).toBeNull();
  });

  it("caps the percent and the remaining count", () => {
    expect(getGoalProgress(100, 68)).toEqual({ done: 68, total: 100, percent: 68, remaining: 32 });
    expect(getGoalProgress(10, 12)).toEqual({ done: 12, total: 10, percent: 100, remaining: 0 });
  });
});

describe("getHabitSubtitle", () => {
  const base = { frequency: "daily", frequencyValue: 0 } as Habit;

  it("joins frequency and time", () => {
    expect(getHabitSubtitle({ ...base, time: "08:00" }, t)).toBe("Every day · 08:00");
  });

  it("leaves the time out when there is none", () => {
    expect(getHabitSubtitle(base, t)).toBe("Every day");
  });
});
