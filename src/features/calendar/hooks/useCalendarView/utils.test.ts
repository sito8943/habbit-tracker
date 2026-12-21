import { describe, expect, it } from "vitest";
import { WeekStart } from "@/features/habits/models";
import { getLeadingBlanks } from "@/features/calendar/hooks/useCalendarMonth/utils";
import { capitalizeFirst, getMonthOf, shiftMonth } from "./utils";

describe("calendar month helpers", () => {
  it("reads the month of a day", () => {
    expect(getMonthOf("2026-12-04")).toEqual({ year: 2026, month: 11 });
  });

  it("shifts across years", () => {
    expect(shiftMonth({ year: 2026, month: 11 }, 1)).toEqual({ year: 2027, month: 0 });
    expect(shiftMonth({ year: 2027, month: 0 }, -1)).toEqual({ year: 2026, month: 11 });
  });

  it("counts blanks before day 1 with Monday first", () => {
    // 1 Dec 2026 is a Tuesday, 1 Feb 2027 a Monday, 1 Nov 2026 a Sunday
    expect(getLeadingBlanks(2026, 11, WeekStart.Monday)).toBe(1);
    expect(getLeadingBlanks(2027, 1, WeekStart.Monday)).toBe(0);
    expect(getLeadingBlanks(2026, 10, WeekStart.Monday)).toBe(6);
  });

  it("counts blanks before day 1 with Sunday first", () => {
    expect(getLeadingBlanks(2026, 11, WeekStart.Sunday)).toBe(2);
    expect(getLeadingBlanks(2027, 1, WeekStart.Sunday)).toBe(1);
    expect(getLeadingBlanks(2026, 10, WeekStart.Sunday)).toBe(0);
  });
});

describe("capitalizeFirst", () => {
  it("upper-cases only the first letter, so Catalan and Spanish keep their lower-case 'del'/'de'", () => {
    expect(capitalizeFirst("desembre del 2026", "ca")).toBe("Desembre del 2026");
    expect(capitalizeFirst("diciembre de 2026", "es")).toBe("Diciembre de 2026");
    expect(capitalizeFirst("December 2026", "en")).toBe("December 2026");
    expect(capitalizeFirst("")).toBe("");
  });
});
