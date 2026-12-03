import type { CSSProperties } from "react";

export type HabitListItemViewModel = {
  id: number;
  name: string;
  /** Time of day (`HH:mm`), when the habit has one */
  time?: string;
  streak: number;
  streakLabel: string;
  logged: boolean;
  selected: boolean;
  checkLabel: string;
  /** Sets `--habit-color` for the tile and the check */
  style: CSSProperties;
};

export type UseHabitListResult = {
  items: HabitListItemViewModel[];
  isEmpty: boolean;
  error: Error | null;
  isSyncing: boolean;
  onToggle: (habitId: number) => void;
  onSelect: (habitId: number) => void;
};
