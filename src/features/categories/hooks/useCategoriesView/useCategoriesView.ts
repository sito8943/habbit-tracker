import { useCallback, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import {
  prefabName,
  suggestions,
  type Category,
  type CategoryPrefab,
} from "@/features/categories/models";
import { useCategoriesContext } from "@/features/categories/providers/Categories";
import { isSpanish } from "@/features/categories/utils";
import { useHabitsContext } from "@/features/habits/providers/Habits";
import type { CategoryItem, UseCategoriesViewResult } from "./types";
import { buildCategoryItems, createCategoryStyle } from "./utils";

/** The categories list with its habit counts, suggestions, and the edit and delete flows */
export const useCategoriesView = (): UseCategoriesViewResult => {
  const { i18n } = useTranslation();
  const spanish = isSpanish(i18n.resolvedLanguage);
  const { habits } = useHabitsContext();
  const {
    categories,
    isLoading,
    loadError,
    loadErrorId,
    retry,
    isSyncing,
    error,
    addCategory,
    deleteCategory,
    isDeletingCategory,
  } = useCategoriesContext();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<Category | undefined>();
  const [deleting, setDeleting] = useState<Category | null>(null);

  const items = useMemo(
    () => buildCategoryItems(categories, habits, spanish),
    [categories, habits, spanish]
  );
  const suggestionItems = useMemo(
    () =>
      suggestions(categories).map((prefab) => ({
        prefab,
        name: prefabName(prefab, spanish),
        style: createCategoryStyle(prefab.color),
      })),
    [categories, spanish]
  );

  const openNew = useCallback(() => {
    setEditing(undefined);
    setDialogOpen(true);
  }, []);
  const openEdit = useCallback((category: Category) => {
    setEditing(category);
    setDialogOpen(true);
  }, []);
  const closeDialog = useCallback(() => setDialogOpen(false), []);

  const askDelete = useCallback((category: Category) => setDeleting(category), []);
  const cancelDelete = useCallback(() => setDeleting(null), []);
  const confirmDelete = useCallback(() => {
    if (deleting) deleteCategory(deleting.id, () => setDeleting(null));
  }, [deleteCategory, deleting]);

  const addSuggestion = useCallback(
    (prefab: CategoryPrefab) =>
      addCategory({
        name: prefabName(prefab, spanish),
        color: prefab.color,
        icon: prefab.icon,
        prefabKey: prefab.key,
      }),
    [addCategory, spanish]
  );

  const deletingItem: CategoryItem | null = deleting
    ? (items.find((item) => item.category.id === deleting.id) ?? null)
    : null;

  return {
    items,
    suggestions: suggestionItems,
    isLoading,
    loadError,
    loadErrorId,
    retry,
    isEmpty: !isLoading && !loadError && items.length === 0,
    isSyncing,
    error,
    dialogCategory: editing,
    dialogOpen,
    openNew,
    openEdit,
    closeDialog,
    deleting: deletingItem,
    isDeleting: isDeletingCategory,
    askDelete,
    cancelDelete,
    confirmDelete,
    addSuggestion,
  };
};
