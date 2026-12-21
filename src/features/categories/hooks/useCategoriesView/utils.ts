import type { Language } from "@/lang/constants";
import type { CSSProperties } from "react";
import { displayName, type Category } from "@/features/categories/models";
import type { Habit } from "@/features/habits/models";
import type { CategoryItem } from "./types";

/** @returns the style that sets the color the tile and chip read */
export const createCategoryStyle = (color: string): CSSProperties =>
  ({ "--category-color": color }) as CSSProperties;

/** @returns how many habits each category id has */
export const countHabitsByCategory = (habits: readonly Habit[]): Map<number, number> => {
  const counts = new Map<number, number>();
  for (const habit of habits) {
    if (habit.categoryId !== undefined) {
      counts.set(habit.categoryId, (counts.get(habit.categoryId) ?? 0) + 1);
    }
  }
  return counts;
};

/**
 * @returns a row per category, with its name in the current language and its habit count (none
 *   while `habits` is undefined)
 */
export const buildCategoryItems = (
  categories: readonly Category[],
  habits: readonly Habit[] | undefined,
  language: Language
): CategoryItem[] => {
  const counts = habits ? countHabitsByCategory(habits) : undefined;
  return categories.map((category) => ({
    category,
    name: displayName(category, language),
    habitCount: counts ? (counts.get(category.id) ?? 0) : undefined,
    style: createCategoryStyle(category.color),
  }));
};
