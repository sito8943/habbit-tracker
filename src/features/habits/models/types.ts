import type { HabitFrequency, HabitKind } from "./constants";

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
  frequencyValue: number;
  goal?: number;
  /** `YYYY-MM-DD` */
  startDate: string;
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
