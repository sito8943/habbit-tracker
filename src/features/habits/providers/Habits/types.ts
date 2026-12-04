import type { ReactNode } from "react";
import type { Habit, LogEntry } from "../../models";

export type HabitsContextType = {
  habits: Habit[];
  logs: LogEntry[];
  selectedDate: string;
  /** Habit shown in the side card; the first habit when none was picked */
  selectedHabitId: number | null;
  addHabit: (name: string, color: string) => void;
  /** @param onDeleted - runs once the server confirmed the delete */
  deleteHabit: (id: number, onDeleted?: () => void) => void;
  /** @param date - `YYYY-MM-DD`, the selected day by default */
  toggleLog: (habitId: number, date?: string) => void;
  selectDate: (date: string) => void;
  selectHabit: (id: number) => void;
  isLoading: boolean;
  isSyncing: boolean;
  isCreatingHabit: boolean;
  isDeletingHabit: boolean;
  isTogglingLog: boolean;
  error: Error | null;
};

export type HabitsProviderProps = {
  children: ReactNode;
};
