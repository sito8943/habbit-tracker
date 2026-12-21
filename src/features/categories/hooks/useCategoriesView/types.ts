import type { CSSProperties } from "react";
import type { Category, CategoryPrefab } from "@/features/categories/models";

export type CategoryItem = {
  category: Category;
  /** Name in the current language */
  name: string;
  /** Undefined while the habits load or failed: the row says nothing rather than "0 habits" */
  habitCount: number | undefined;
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
  /** The categories never loaded: show the failure with Retry, not the empty state */
  loadError: Error | null;
  loadErrorId: string | undefined;
  retry: () => void;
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
