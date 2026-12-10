import { useCallback, useMemo } from "react";
import {
  useCategoriesQuery,
  useCreateCategoryMutation,
  useDeleteCategoryMutation,
  useUpdateCategoryMutation,
} from "@/features/categories/entities";
import type { CreateCategoryInput, UpdateCategoryInput } from "@/features/categories/entities";
import { mergeErrors } from "@/features/habits/providers/Habits/utils";
import type { CategoriesContextType, CategoriesProviderProps } from "./types";
import { CategoriesContext } from "./useCategoriesContext";

export const CategoriesProvider = ({ children }: CategoriesProviderProps) => {
  const categoriesQuery = useCategoriesQuery();
  const {
    mutate: createCategory,
    error: createError,
    isPending: isCreatingCategory,
    reset: resetCreate,
  } = useCreateCategoryMutation();
  const {
    mutate: editCategory,
    error: updateError,
    isPending: isUpdatingCategory,
    reset: resetUpdate,
  } = useUpdateCategoryMutation();
  const {
    mutate: removeCategory,
    error: deleteError,
    isPending: isDeletingCategory,
  } = useDeleteCategoryMutation();

  const addCategory = useCallback(
    (input: CreateCategoryInput, onDone?: () => void) => {
      createCategory(input, { onSuccess: onDone });
    },
    [createCategory]
  );

  const updateCategory = useCallback(
    (input: UpdateCategoryInput, onDone?: () => void) => {
      editCategory(input, { onSuccess: onDone });
    },
    [editCategory]
  );

  const deleteCategory = useCallback(
    (id: number, onDeleted?: () => void) => {
      removeCategory(id, { onSuccess: onDeleted });
    },
    [removeCategory]
  );

  const clearSaveError = useCallback(() => {
    resetCreate();
    resetUpdate();
  }, [resetCreate, resetUpdate]);

  const categories = useMemo(() => categoriesQuery.data ?? [], [categoriesQuery.data]);
  const saveError = mergeErrors(createError, updateError);
  const error = mergeErrors(categoriesQuery.error, deleteError);
  const isLoading = categoriesQuery.isLoading;
  const isSyncing =
    categoriesQuery.isFetching || isCreatingCategory || isUpdatingCategory || isDeletingCategory;

  const contextValue = useMemo<CategoriesContextType>(
    () => ({
      categories,
      addCategory,
      updateCategory,
      deleteCategory,
      isLoading,
      isSyncing,
      isCreatingCategory,
      isUpdatingCategory,
      isDeletingCategory,
      saveError,
      clearSaveError,
      error,
    }),
    [
      categories,
      addCategory,
      updateCategory,
      deleteCategory,
      isLoading,
      isSyncing,
      isCreatingCategory,
      isUpdatingCategory,
      isDeletingCategory,
      saveError,
      clearSaveError,
      error,
    ]
  );

  return <CategoriesContext.Provider value={contextValue}>{children}</CategoriesContext.Provider>;
};
