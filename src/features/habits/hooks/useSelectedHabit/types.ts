import type { CSSProperties } from "react";

export type SelectedHabitViewModel = {
  id: number;
  name: string;
  frequencyLabel: string;
  streak: number;
  /** What the streak counts, e.g. "days", "weeks" */
  streakUnit: string;
  bestStreak: number;
  logged: boolean;
  actionLabel: string;
  style: CSSProperties;
};

export type UseSelectedHabitResult = {
  habit: SelectedHabitViewModel | null;
  isSyncing: boolean;
  isDeletingHabit: boolean;
  onToggle: () => void;
  onDelete: () => void;
};
