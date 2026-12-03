import type { DayFill } from "./types";

/** @param completion - share of habits done on a day, 0..1 */
export const getDayFill = (completion: number): DayFill => {
  if (completion >= 1) return "full";
  return completion > 0 ? "partial" : "none";
};
