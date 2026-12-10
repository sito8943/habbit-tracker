import type {
  HabitListCategoryChoice,
  HabitListOptions as HabitListOptionsValue,
} from "@/features/habits/hooks";

export type HabitListOptionsProps = {
  options: HabitListOptionsValue;
  onChange: (options: HabitListOptionsValue) => void;
  /** Categories (and "no category") that habits can be filtered by */
  categoryChoices: HabitListCategoryChoice[];
  /** The user has categories: offers the category filter and the grouping */
  hasCategories: boolean;
  /** Filters on, for the badge */
  activeFilters: number;
  isDefault: boolean;
};
