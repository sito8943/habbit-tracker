import type { CSSProperties } from "react";
import type { CategoryChipData } from "@/features/categories/models";
import type { Habit } from "@/features/habits/models";
import type { HeatCell } from "@/features/habits/hooks/useProgressSummary";

export type WeekdayBar = {
  /** Short weekday name, Monday first */
  label: string;
  /** Days logged on this weekday in the counted weeks (relapses for a quit habit) */
  count: number;
  /** Bar height, 0..100, relative to the busiest weekday */
  percent: number;
  isToday: boolean;
};

export type HabitGoalProgress = {
  done: number;
  total: number;
  /** 0..100 */
  percent: number;
  remaining: number;
};

export type HabitDetailViewModel = {
  id: number;
  name: string;
  /** Font Awesome name; none = default icon */
  icon?: string;
  /** Quit habit: the heatmap shows clean days and the weekday bars relapses */
  isQuit: boolean;
  /** Frequency and time, e.g. "Every day · 08:00" */
  subtitle: string;
  style: CSSProperties;
  /** Null when the habit has no category or it no longer exists */
  category: CategoryChipData | null;
  /** Columns are weeks (Monday first), oldest first */
  heat: HeatCell[];
  completedLabel: string;
  bars: WeekdayBar[];
  streak: number;
  /** "Streak", or "Clean" for a quit habit */
  streakLabel: string;
  streakUnit: string;
  bestStreak: number;
  /** Null when the habit has no goal */
  goal: HabitGoalProgress | null;
  /** Logged today: done, or a relapse for a quit habit */
  loggedToday: boolean;
  actionLabel: string;
};

export type UseHabitDetailResult = {
  habit: HabitDetailViewModel | null;
  /** The stored habit, for the edit dialog */
  source: Habit | undefined;
  isLoading: boolean;
  /** Habits loaded and none has the id from the route */
  notFound: boolean;
  isSyncing: boolean;
  isDeletingHabit: boolean;
  confirmOpen: boolean;
  editOpen: boolean;
  openEdit: () => void;
  closeEdit: () => void;
  onToggleToday: () => void;
  askDelete: () => void;
  cancelDelete: () => void;
  confirmDelete: () => void;
};
