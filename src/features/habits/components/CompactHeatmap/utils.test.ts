import { describe, expect, it } from "vitest";
import type { HeatCell } from "@/features/habits/hooks";
import { getMonthLabels } from "./utils";

const makeCells = (start: Date, days: number): HeatCell[] =>
  Array.from({ length: days }, (_, index) => {
    const date = new Date(start.getFullYear(), start.getMonth(), start.getDate() + index);
    const pad = (value: number) => String(value).padStart(2, "0");
    return {
      date: `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`,
      level: 0,
      isToday: false,
      isFuture: false,
    };
  });

describe("getMonthLabels", () => {
  it("labels column 0 and each month start, 4 days per column", () => {
    const cells = makeCells(new Date(2026, 0, 20), 4 * 20);
    const labels = getMonthLabels(cells, "en");
    expect(labels.map((label) => label.text)).toEqual(["Jan", "Feb", "Mar", "Apr"]);
    // Feb 1 is 12 days after Jan 20 -> index 12 -> column 3
    expect(labels[1].column).toBe(3);
    expect(labels[0].column).toBe(0);
  });

  it("skips a label less than 3 columns after the previous one", () => {
    const cells = makeCells(new Date(2026, 0, 30), 4 * 10);
    const labels = getMonthLabels(cells, "en");
    // Feb 1 is index 2 -> column 0, too close to the first label
    expect(labels.map((label) => label.text)).toEqual(["Jan", "Mar"]);
  });
});
