import type { Language } from "@/lang/constants";
import { buildCategoryFields, type CategoryFields } from "@/features/categories/entities";
import { displayName, type Category } from "@/features/categories/models";
import { DEFAULT_HABIT_COLOR } from "@/features/habits/utils/constants";
import type { CategoryFormValues } from "./types";

/** @returns the category's values (its name in the current language), or blank ones for a new one */
export const getInitialValues = (
  category: Category | undefined,
  language: Language
): CategoryFormValues =>
  category
    ? { name: displayName(category, language), color: category.color }
    : { name: "", color: DEFAULT_HABIT_COLOR };

/** @returns the fields to save, or null while the name is empty or too long */
export const buildFormFields = (values: CategoryFormValues): CategoryFields | null =>
  buildCategoryFields(values);
