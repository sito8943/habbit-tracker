import type { ReactNode } from "react";
import type { Habit, LogEntry } from "../../models";

export type HabitsContextType = {
  habits: Habit[];
  logs: LogEntry[];
  selectedDate: string;
  /** Habit shown in the side card; the first habit when none was picked */
  selectedHabitId: number | null;
  addHabit: (name: string, color: string) => void;
  deleteHabit: (id: number) => void;
  toggleLog: (habitId: number) => void;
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
