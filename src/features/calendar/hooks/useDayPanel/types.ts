import type { CSSProperties } from "react";

export type DayPanelHabit = {
  id: number;
  name: string;
  /** Font Awesome name; none = default icon */
  icon?: string;
  /** Logged that day: done, or a relapse for a quit habit */
  logged: boolean;
  isQuit: boolean;
  checkLabel: string;
  /** Sets `--habit-color` for the tile and the check */
  style: CSSProperties;
};

export type UseDayPanelResult = {
  /** e.g. "Thursday" */
  weekday: string;
  /** e.g. "3 December" */
  dateLabel: string;
  done: number;
  total: number;
  summary: string;
  habits: DayPanelHabit[];
  /** Before today: logging it changes past streaks */
  isPast: boolean;
  error: Error | null;
  /** First load of the habits in flight: no totals or list yet */
  isLoading: boolean;
  /** The habits never loaded: show the failure with Retry, not "no habits" */
  loadError: Error | null;
  loadErrorId: string | undefined;
  retry: () => void;
  isSyncing: boolean;
  onToggle: (habitId: number) => void;
};
