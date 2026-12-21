import type { ReactNode } from "react";
import type { CreateHabitInput, UpdateHabitInput } from "@/features/habits/entities";
import type { Habit, LogEntry } from "@/features/habits/models";

export type HabitsContextType = {
  /** `undefined` until the habits answered: `[]` means the server said there are none */
  habits: Habit[] | undefined;
  /** `undefined` until the logs answered, like `habits` */
  logs: LogEntry[] | undefined;
  selectedDate: string;
  /** Habit shown in the side card; the first habit when none was picked */
  selectedHabitId: number | null;
  /** @param onDone - runs once the server confirmed the new habit */
  addHabit: (input: CreateHabitInput, onDone?: () => void) => void;
  /** @param onDone - runs once the server confirmed the change */
  updateHabit: (
    input: UpdateHabitInput,
    onDone?: () => void,
    /** Called with the `updatedAt` the server has after a conflict that left the dialog open */
    onConflict?: (updatedAt: string) => void
  ) => void;
  /** @param onDeleted - runs once the server confirmed the delete */
  deleteHabit: (id: number, onDeleted?: () => void) => void;
  /** @param date - `YYYY-MM-DD`, the selected day by default */
  toggleLog: (habitId: number, date?: string) => void;
  selectDate: (date: string) => void;
  selectHabit: (id: number) => void;
  isLoading: boolean;
  /** The habits never loaded and the request failed: not the same as "no habits" */
  loadError: Error | null;
  /** Request id the server gave the failed load; none when it sent none */
  loadErrorId: string | undefined;
  /** Asks again for whatever failed (habits, logs) */
  retry: () => void;
  /** A habit is being saved or deleted */
  isSyncing: boolean;
  /** Habits are reloading in the background; the checks stay usable */
  isRefreshing: boolean;
  isCreatingHabit: boolean;
  isUpdatingHabit: boolean;
  isDeletingHabit: boolean;
  isTogglingLog: boolean;
  /** Error of the last create or update; the dialog shows it instead of the list */
  saveError: Error | null;
  clearSaveError: () => void;
  error: Error | null;
};

export type HabitsProviderProps = {
  children: ReactNode;
};
