import { DEFAULT_WEEK_START, WeekStart } from "@/features/habits/models";

/** @returns the value when it is a known week start, the default otherwise */
export const toWeekStart = (value: unknown): WeekStart =>
  value === WeekStart.Monday || value === WeekStart.Sunday ? value : DEFAULT_WEEK_START;
