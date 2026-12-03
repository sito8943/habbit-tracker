import { useCallback, useMemo } from "react";
import { useHabitsContext } from "../../providers/Habits";
import type { UseHabitListResult } from "./types";
import { mapHabitToListItem } from "./utils";

export const useHabitList = (): UseHabitListResult => {
  const { habits, logs, selectedDate, deleteHabit, toggleLog, error, isSyncing, isDeletingHabit } =
    useHabitsContext();

  const onDelete = useCallback(
    (id: number) => {
      deleteHabit(id);
    },
    [deleteHabit]
  );

  const onToggle = useCallback(
    (habitId: number) => {
      toggleLog(habitId);
    },
    [toggleLog]
  );

  const items = useMemo(
    () => habits.map((habit) => mapHabitToListItem(habit, logs, selectedDate)),
    [habits, logs, selectedDate]
  );

  return {
    items,
    isEmpty: items.length === 0,
    error,
    isSyncing,
    isDeletingHabit,
    onDelete,
    onToggle,
  };
};
