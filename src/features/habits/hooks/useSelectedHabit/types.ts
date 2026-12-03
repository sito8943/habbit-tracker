import type { CSSProperties } from "react";

export type SelectedHabitViewModel = {
  id: number;
  name: string;
  frequencyLabel: string;
  streak: number;
  streakUnit: string;
  bestStreak: number;
  bestStreakUnit: string;
  logged: boolean;
  actionLabel: string;
  actionHint: string;
  style: CSSProperties;
};

export type UseSelectedHabitResult = {
  habit: SelectedHabitViewModel | null;
  isSyncing: boolean;
  isDeletingHabit: boolean;
  onToggle: () => void;
  onDelete: () => void;
};
