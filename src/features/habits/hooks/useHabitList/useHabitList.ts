import { useMemo } from "react";
import { useTranslation } from "react-i18next";
import { useHabitsContext } from "@/features/habits/providers/Habits";
import type { UseHabitListResult } from "./types";
import { mapHabitToListItem } from "./utils";

export const useHabitList = (): UseHabitListResult => {
  const { t } = useTranslation("habits");
  const { habits, logs, selectedDate, selectedHabitId, toggleLog, selectHabit, error, isSyncing } =
    useHabitsContext();

  const items = useMemo(
    () => habits.map((habit) => mapHabitToListItem(habit, logs, selectedDate, selectedHabitId, t)),
    [habits, logs, selectedDate, selectedHabitId, t]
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
