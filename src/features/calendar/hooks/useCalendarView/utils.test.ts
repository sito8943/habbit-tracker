import { describe, expect, it } from "vitest";
import { getLeadingBlanks } from "@/features/calendar/hooks/useCalendarMonth/utils";
import { getMonthOf, shiftMonth } from "./utils";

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
    expect(getLeadingBlanks(2026, 11)).toBe(1);
    expect(getLeadingBlanks(2027, 1)).toBe(0);
    expect(getLeadingBlanks(2026, 10)).toBe(6);
  });
});
