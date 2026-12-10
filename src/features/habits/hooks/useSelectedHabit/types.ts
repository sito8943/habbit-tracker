import type { CSSProperties } from "react";

export type SelectedHabitViewModel = {
  id: number;
  name: string;
  frequencyLabel: string;
  /** Font Awesome name; none = default icon */
  icon?: string;
  streak: number;
  /** What the streak counts, e.g. "days", "weeks" */
  streakUnit: string;
  bestStreak: number;
  /** Logged on the selected day: done, or a relapse for a quit habit */
  logged: boolean;
  isQuit: boolean;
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
