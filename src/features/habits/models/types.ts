import type { HabitFrequency, HabitKind, StreakUnit } from "./constants";

/** Habit as stored by servers/habits (deleted rows are filtered out before use) */
export interface Habit {
  id: number;
  clientId: string;
  name: string;
  /** `#RRGGBB` */
  color: string;
  icon?: string;
  kind: HabitKind;
  frequency: HabitFrequency;
  /**
   * Weekday bitmask (Monday = bit 0); `weekdays_min` = bitmask + times x 128; every-N days;
   * times per week/month
   */
  frequencyValue: number;
  goal?: number;
  /** `YYYY-MM-DD` */
  startDate: string;
  /** `YYYY-MM-DD`, last day it counts (inclusive, >= `startDate`); none/null = no end */
  endDate?: string | null;
  /** `HH:mm` */
  time?: string;
  categoryId?: number;
  createdAt: string;
  updatedAt: string;
  deletedAt?: string;
}

/** One day marked as done for a habit */
export interface LogEntry {
  id: number;
  clientId: string;
  /** Server id of the habit */
  habitId: number;
  /** `YYYY-MM-DD` */
  logDate: string;
  createdAt: string;
  updatedAt: string;
  deletedAt?: string;
}

/** A habit's frequency with its value decoded and kept inside the allowed range (like mobile) */
export type Frequency =
  | { type: "daily" }
  /** `mask`: weekday bitmask, Monday = bit 0 */
  | { type: "weekdays"; mask: number }
  | { type: "interval"; days: number }
  | { type: "week"; times: number }
  | { type: "month"; times: number }
  | { type: "weekdays_min"; mask: number; times: number };

export interface Streak {
  current: number;
  best: number;
  unit: StreakUnit;
}

/** Progress inside the current week/month of a flexible habit */
export interface PeriodProgress {
  done: number;
  target: number;
  unit: StreakUnit;
}
