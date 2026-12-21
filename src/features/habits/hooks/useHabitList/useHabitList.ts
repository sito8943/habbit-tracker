import { useMemo } from "react";
import { useTranslation } from "react-i18next";
import { findCategoryChip, toCategoryChip } from "@/features/categories/models";
import { useCategoriesContext } from "@/features/categories/providers/Categories";
import { isSpanish } from "@/features/categories/utils";
import { useWeekStart } from "@/features/settings/providers/WeekStart";
import { getRequestId } from "@/shared/lib/api";
import { useHabitsContext } from "@/features/habits/providers/Habits";
import useLocalStorage from "@/shared/hooks/useLocalStorage";
import { DEFAULT_HABIT_LIST_OPTIONS, HABIT_LIST_OPTIONS_STORAGE_KEY } from "./constants";
import type { HabitListCategoryChoice, UseHabitListResult } from "./types";
import {
  applyHabitListOptions,
  countActiveFilters,
  groupByCategory,
  isDefaultHabitListOptions,
  keepKnownCategories,
  mapHabitToListItem,
  normalizeHabitListOptions,
  sortByTime,
} from "./utils";

export const useHabitList = (): UseHabitListResult => {
  const { t, i18n } = useTranslation("habits");
  const { categories } = useCategoriesContext();
  const spanish = isSpanish(i18n.resolvedLanguage);
  const { weekStart } = useWeekStart();
  const {
    habits,
    logs,
    selectedDate,
    selectedHabitId,
    toggleLog,
    selectHabit,
    error,
    isSyncing,
    isRefreshing,
    isLoading,
    loadError,
    retry,
  } = useHabitsContext();
  const [stored, setStored] = useLocalStorage(
    HABIT_LIST_OPTIONS_STORAGE_KEY,
    DEFAULT_HABIT_LIST_OPTIONS
  );

  const categoryChips = useMemo(
    () => categories.map((category) => toCategoryChip(category, spanish)),
    [categories, spanish]
  );

  const all = useMemo(
    () =>
      sortByTime(
        (habits ?? []).map((habit) =>
          mapHabitToListItem(
            habit,
            logs ?? [],
            selectedDate,
            selectedHabitId,
            t,
            weekStart,
            findCategoryChip(categories, habit.categoryId, spanish)
          )
        )
      ),
    [habits, logs, selectedDate, selectedHabitId, t, weekStart, categories, spanish]
  );

  const hasUncategorized = all.some((habit) => !habit.category);
  const categoryChoices = useMemo<HabitListCategoryChoice[]>(
    () => [
      ...categoryChips.map((category) => ({ id: category.id, category })),
      ...(hasUncategorized ? [{ id: null, category: null }] : []),
    ],
    [categoryChips, hasUncategorized]
  );

  const options = useMemo(
    () =>
      keepKnownCategories(
        normalizeHabitListOptions(stored),
        new Set(categoryChoices.map((choice) => choice.id))
      ),
    [stored, categoryChoices]
  );

  const open = useMemo(() => all.filter((habit) => habit.open), [all]);
  const items = useMemo(() => applyHabitListOptions(open, options), [open, options]);
  const others = useMemo(
    () =>
      applyHabitListOptions(
        all.filter((habit) => !habit.open),
        options
      ),
    [all, options]
  );

  const hasCategories = categoryChips.length > 0;
  const isGrouped = options.groupByCategory && hasCategories;
  const groups = useMemo(
    () => (isGrouped ? groupByCategory(items, categoryChips) : [{ category: null, rows: items }]),
    [isGrouped, items, categoryChips]
  );

  return {
    items,
    groups,
    isGrouped,
    others,
    // Only a loaded answer can say "no habits"; while loading or after a failure it cannot
    isEmpty: habits !== undefined && all.length === 0,
    emptyReason: items.length > 0 ? null : open.length > 0 ? "noMatch" : "nothingDue",
    allDone: items.length > 0 && items.every((habit) => habit.done),
    options,
    onOptionsChange: setStored,
    clearFilters: () => setStored({ ...DEFAULT_HABIT_LIST_OPTIONS, view: options.view }),
    activeFilters: countActiveFilters(options),
    isDefaultOptions: isDefaultHabitListOptions(options),
    categoryChoices,
    hasCategories,
    error,
    isSyncing,
    isRefreshing,
    isLoading,
    loadError,
    loadErrorId: getRequestId(loadError),
    retry,
    onToggle: toggleLog,
    onSelect: selectHabit,
  };
};
