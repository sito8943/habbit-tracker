import type { CSSProperties } from "react";
import type { Category, CategoryPrefab } from "@/features/categories/models";

export type CategoryItem = {
  category: Category;
  /** Name in the current language */
  name: string;
  habitCount: number;
  /** Sets `--category-color` */
  style: CSSProperties;
};

export type SuggestionItem = {
  prefab: CategoryPrefab;
  name: string;
  style: CSSProperties;
};

export type UseCategoriesViewResult = {
  items: CategoryItem[];
  suggestions: SuggestionItem[];
  isLoading: boolean;
  isEmpty: boolean;
  isSyncing: boolean;
  error: Error | null;
  /** The category being edited; "new" while the dialog creates one */
  dialogCategory: Category | undefined;
  dialogOpen: boolean;
  openNew: () => void;
  openEdit: (category: Category) => void;
  closeDialog: () => void;
  deleting: CategoryItem | null;
  isDeleting: boolean;
  askDelete: (category: Category) => void;
  cancelDelete: () => void;
  confirmDelete: () => void;
  addSuggestion: (prefab: CategoryPrefab) => void;
};
