import type { CSSProperties } from "react";

export type SelectedHabitViewModel = {
  id: number;
  name: string;
  frequencyLabel: string;
  streak: number;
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
