import { useMemo } from "react";
import { useTranslation } from "react-i18next";
import { findCategoryChip } from "@/features/categories/models";
import { useCategoriesContext } from "@/features/categories/providers/Categories";
import { isSpanish } from "@/features/categories/utils";
import { useHabitsContext } from "@/features/habits/providers/Habits";
import type { UseHabitListResult } from "./types";
import { mapHabitToListItem } from "./utils";

export const useHabitList = (): UseHabitListResult => {
  const { t, i18n } = useTranslation("habits");
  const { categories } = useCategoriesContext();
  const spanish = isSpanish(i18n.resolvedLanguage);
  const { habits, logs, selectedDate, selectedHabitId, toggleLog, selectHabit, error, isSyncing } =
    useHabitsContext();

  const items = useMemo(
    () =>
      habits.map((habit) =>
        mapHabitToListItem(
          habit,
          logs,
          selectedDate,
          selectedHabitId,
          t,
          findCategoryChip(categories, habit.categoryId, spanish)
        )
      ),
    [habits, logs, selectedDate, selectedHabitId, t, categories, spanish]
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
