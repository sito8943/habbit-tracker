import { useMemo } from "react";
import { useHabitsContext } from "../../providers/Habits";
import type { UseHabitListResult } from "./types";
import { mapHabitToListItem } from "./utils";

export const useHabitList = (): UseHabitListResult => {
  const { habits, logs, selectedDate, selectedHabitId, toggleLog, selectHabit, error, isSyncing } =
    useHabitsContext();

  const items = useMemo(
    () => habits.map((habit) => mapHabitToListItem(habit, logs, selectedDate, selectedHabitId)),
    [habits, logs, selectedDate, selectedHabitId]
  );

  return {
    items,
    isEmpty: items.length === 0,
    error,
    isSyncing,
    onToggle: toggleLog,
    onSelect: selectHabit,
  };
};
