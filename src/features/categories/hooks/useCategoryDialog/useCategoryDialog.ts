import { useCallback, useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { useCategoriesContext } from "@/features/categories/providers/Categories";
import { categoryLanguage } from "@/features/categories/utils";
import type { CategoryFormValues, UseCategoryDialogProps, UseCategoryDialogResult } from "./types";
import { buildFormFields, getInitialValues } from "./utils";

/** Form state and save of the new/edit category dialog */
export const useCategoryDialog = ({
  open,
  category,
  onClose,
}: UseCategoryDialogProps): UseCategoryDialogResult => {
  const { i18n } = useTranslation();
  const language = categoryLanguage(i18n.resolvedLanguage);
  const {
    addCategory,
    updateCategory,
    isCreatingCategory,
    isUpdatingCategory,
    saveError,
    clearSaveError,
  } = useCategoriesContext();
  const [values, setValues] = useState<CategoryFormValues>(() =>
    getInitialValues(category, language)
  );
  // `updatedAt` the form values come from; moves only when a conflict is reported, never on refetch
  const [baseUpdatedAt, setBaseUpdatedAt] = useState(category?.updatedAt);
  const [wasOpen, setWasOpen] = useState(open);

  // Start from the category's values (or blank) every time the dialog opens
  if (open !== wasOpen) {
    setWasOpen(open);
    if (open) {
      setValues(getInitialValues(category, language));
      setBaseUpdatedAt(category?.updatedAt);
    }
  }

  useEffect(() => {
    if (open) clearSaveError();
  }, [open, clearSaveError]);

  const isSaving = isCreatingCategory || isUpdatingCategory;
  const fields = buildFormFields(values);

  const onSubmit = useCallback(() => {
    if (!fields || isSaving) return;
    if (category) {
      updateCategory(
        { category, fields, baseUpdatedAt: baseUpdatedAt ?? category.updatedAt },
        onClose,
        setBaseUpdatedAt
      );
    } else addCategory(fields, onClose);
  }, [addCategory, baseUpdatedAt, category, fields, isSaving, onClose, updateCategory]);

  return {
    values,
    isEdit: category !== undefined,
    isSaving,
    canSave: fields !== null,
    error: saveError,
    onNameChange: (name) => setValues((current) => ({ ...current, name })),
    onColorSelect: (color) => setValues((current) => ({ ...current, color })),
    onSubmit,
  };
};
