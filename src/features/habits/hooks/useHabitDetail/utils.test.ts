import { describe, expect, it } from "vitest";
import i18n from "@/i18n";
import { WeekStart, type Habit } from "@/features/habits/models";
import { StreakUnit } from "@/features/habits/models";
import {
  buildHabitHeat,
  formatMediumDate,
  formatShortDate,
  getGoalProgress,
  getHabitSubtitle,
  getNextDueLabel,
  getPeriodProgress,
  getWeekdayBars,
} from "./utils";

const t = i18n.getFixedT("en", "habits");
const tEs = i18n.getFixedT("es", "habits");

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

describe("getNextDueLabel", () => {
  it("says Today and Tomorrow, then the weekday and date", () => {
    expect(getNextDueLabel(TODAY, TODAY, undefined, t, "en")).toBe("Today");
    expect(getNextDueLabel("2026-12-04", TODAY, undefined, t, "en")).toBe("Tomorrow");
    expect(getNextDueLabel("2026-12-07", TODAY, undefined, t, "en")).toBe("Mon 7 Dec");
  });

  it("adds the habit's time", () => {
    expect(getNextDueLabel(TODAY, TODAY, "08:00", t, "en")).toBe("Today · 08:00");
    expect(getNextDueLabel("2026-12-07", TODAY, "21:30", t, "en")).toBe("Mon 7 Dec · 21:30");
  });

  it("speaks Spanish", () => {
    expect(getNextDueLabel(TODAY, TODAY, undefined, tEs, "es")).toBe("Hoy");
    expect(getNextDueLabel("2026-12-04", TODAY, undefined, tEs, "es")).toBe("Mañana");
    expect(getNextDueLabel("2026-12-07", TODAY, undefined, tEs, "es")).toMatch(/^lun\.? 7 dic/);
  });
});

describe("date formats", () => {
  it("formats short and medium dates", () => {
    expect(formatShortDate("2026-12-07", "en")).toBe("Mon 7 Dec");
    expect(formatMediumDate("2026-12-07", "en")).toBe("Dec 7, 2026");
  });
});

describe("getPeriodProgress", () => {
  it("gives the bar fill and the label of a week", () => {
    expect(getPeriodProgress({ done: 2, target: 3, unit: StreakUnit.Weeks }, t)).toEqual({
      done: 2,
      target: 3,
      percent: 67,
      label: "2/3 this week",
    });
  });

  it("labels a month and caps the bar at 100", () => {
    expect(getPeriodProgress({ done: 6, target: 4, unit: StreakUnit.Months }, t)).toMatchObject({
      percent: 100,
      label: "6/4 this month",
    });
    expect(getPeriodProgress({ done: 1, target: 4, unit: StreakUnit.Months }, tEs)?.label).toBe(
      "1/4 este mes"
    );
  });

  it("has none for habits without a period", () => {
    expect(getPeriodProgress(null, t)).toBeNull();
  });
});
