import type { CSSProperties } from "react";
import type { CategoryChipData } from "@/features/categories/models";

export type HabitListItemViewModel = {
  id: number;
  name: string;
  /** Font Awesome name; none = default icon */
  icon?: string;
  /** Time of day (`HH:mm`), when the habit has one */
  time?: string;
  /** The habit's category; none when it has none or it no longer exists */
  category?: CategoryChipData;
  streak: number;
  streakLabel: string;
  /** Quit habit: `logged` is a relapse, the streak counts clean days */
  isQuit: boolean;
  /** Logged on the selected day: done for a build habit, a relapse for a quit one */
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
