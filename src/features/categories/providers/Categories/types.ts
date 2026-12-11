import type { ReactNode } from "react";
import type { CreateCategoryInput, UpdateCategoryInput } from "@/features/categories/entities";
import type { Category } from "@/features/categories/models";

export type CategoriesContextType = {
  categories: Category[];
  /** @param onDone - runs once the server confirmed the new category */
  addCategory: (input: CreateCategoryInput, onDone?: () => void) => void;
  /** @param onDone - runs once the server confirmed the change */
  updateCategory: (
    input: UpdateCategoryInput,
    onDone?: () => void,
    /** Called with the `updatedAt` the server has after a conflict that left the dialog open */
    onConflict?: (updatedAt: string) => void
  ) => void;
  /** @param onDeleted - runs once the server confirmed the delete */
  deleteCategory: (id: number, onDeleted?: () => void) => void;
  isLoading: boolean;
  isSyncing: boolean;
  isCreatingCategory: boolean;
  isUpdatingCategory: boolean;
  isDeletingCategory: boolean;
  /** Error of the last create or update; the dialog shows it instead of the list */
  saveError: Error | null;
  clearSaveError: () => void;
  /** Error of loading, deleting or adding a suggestion */
  error: Error | null;
};

export type CategoriesProviderProps = {
  children: ReactNode;
};
