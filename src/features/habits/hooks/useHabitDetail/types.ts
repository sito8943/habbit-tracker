import type { CSSProperties } from "react";
import type { Habit } from "../../models";
import type { HeatCell } from "../useProgressSummary";

export type WeekdayBar = {
  /** Short weekday name, Monday first */
  label: string;
  /** Days done on this weekday in the counted weeks */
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
  /** Frequency and time, e.g. "Every day · 08:00" */
  subtitle: string;
  style: CSSProperties;
  /** Columns are weeks (Monday first), oldest first */
  heat: HeatCell[];
  completedLabel: string;
  bars: WeekdayBar[];
  streak: number;
  streakUnit: string;
  bestStreak: number;
  /** Null when the habit has no goal */
  goal: HabitGoalProgress | null;
  loggedToday: boolean;
  actionLabel: string;
  actionHint: string;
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
