import { useCallback, useMemo } from "react";
import { useTranslation } from "react-i18next";
import { TOAST_COLORS, useToast } from "@sito/ui";
import {
  useCategoriesQuery,
  useCreateCategoryMutation,
  useDeleteCategoryMutation,
  useUpdateCategoryMutation,
} from "@/features/categories/entities";
import type { CreateCategoryInput, UpdateCategoryInput } from "@/features/categories/entities";
import { useTrackFeature } from "@/shared/lib/featureUsage";
import { getConflictUpdatedAt, getRequestId, isSyncConflictError } from "@/shared/lib/api";
import { mergeErrors } from "@/features/habits/providers/Habits/utils";
import type { CategoriesContextType, CategoriesProviderProps } from "./types";
import { CategoriesContext } from "./useCategoriesContext";

export const CategoriesProvider = ({ children }: CategoriesProviderProps) => {
  const { t } = useTranslation("categories");
  const toast = useToast();
  const track = useTrackFeature();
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
      createCategory(input, {
        onSuccess: () => {
          track("category.create");
          onDone?.();
        },
      });
    },
    [createCategory, track]
  );

  const updateCategory = useCallback(
    (input: UpdateCategoryInput, onDone?: () => void, onConflict?: (updatedAt: string) => void) => {
      editCategory(input, {
        onSuccess: () => {
          track("category.update");
          onDone?.();
        },
        onError: (error) => {
          if (!isSyncConflictError(error)) return;
          // The dialog stays open to review a change; a category deleted elsewhere is gone, so close
          toast({
            message: t(error.deleted ? "conflict.deleted" : "conflict.changed"),
            color: TOAST_COLORS.WARNING,
          });
          if (error.deleted) {
            onDone?.();
            return;
          }
          const current = getConflictUpdatedAt(error, input.category.id);
          if (current) onConflict?.(current);
        },
      });
    },
    [editCategory, t, toast, track]
  );

  const deleteCategory = useCallback(
    (id: number, onDeleted?: () => void) => {
      removeCategory(id, {
        onSuccess: () => {
          track("category.delete");
          onDeleted?.();
        },
      });
    },
    [removeCategory, track]
  );

  const clearSaveError = useCallback(() => {
    resetCreate();
    resetUpdate();
  }, [resetCreate, resetUpdate]);

  const categories = useMemo(() => categoriesQuery.data ?? [], [categoriesQuery.data]);
  // Conflicts are told with a toast, not as a dialog error
  const saveError = mergeErrors(createError, isSyncConflictError(updateError) ? null : updateError);
  const loadError = categoriesQuery.data === undefined ? mergeErrors(categoriesQuery.error) : null;
  const loadErrorId = getRequestId(loadError);
  const error = mergeErrors(loadError ? null : categoriesQuery.error, deleteError);
  const retryCategoriesQuery = categoriesQuery.refetch;
  const retry = useCallback(() => void retryCategoriesQuery(), [retryCategoriesQuery]);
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
      loadError,
      loadErrorId,
      retry,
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
      loadError,
      loadErrorId,
      retry,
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
