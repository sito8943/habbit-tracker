import type { CategoryChipData } from "@/features/categories/models";

export type HabitCategoryFieldProps = {
  /** The user's categories, in list order */
  categories: CategoryChipData[];
  /** Id of the picked category; null = none */
  value: number | null;
  onSelect: (categoryId: number | null) => void;
};
