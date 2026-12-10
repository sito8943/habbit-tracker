import { useCallback, useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { useCategoriesContext } from "@/features/categories/providers/Categories";
import { isSpanish } from "@/features/categories/utils";
import type { CategoryFormValues, UseCategoryDialogProps, UseCategoryDialogResult } from "./types";
import { buildFormFields, getInitialValues } from "./utils";

/** Form state and save of the new/edit category dialog */
export const useCategoryDialog = ({
  open,
  category,
  onClose,
}: UseCategoryDialogProps): UseCategoryDialogResult => {
  const { i18n } = useTranslation();
  const spanish = isSpanish(i18n.resolvedLanguage);
  const {
    addCategory,
    updateCategory,
    isCreatingCategory,
    isUpdatingCategory,
    saveError,
    clearSaveError,
  } = useCategoriesContext();
  const [values, setValues] = useState<CategoryFormValues>(() =>
    getInitialValues(category, spanish)
  );
  const [wasOpen, setWasOpen] = useState(open);

  // Start from the category's values (or blank) every time the dialog opens
  if (open !== wasOpen) {
    setWasOpen(open);
    if (open) setValues(getInitialValues(category, spanish));
  }

  useEffect(() => {
    if (open) clearSaveError();
  }, [open, clearSaveError]);

  const isSaving = isCreatingCategory || isUpdatingCategory;
  const fields = buildFormFields(values);

  const onSubmit = useCallback(() => {
    if (!fields || isSaving) return;
    if (category) updateCategory({ category, fields }, onClose);
    else addCategory(fields, onClose);
  }, [addCategory, category, fields, isSaving, onClose, updateCategory]);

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
