import { useCallback, useEffect, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { toCategoryChip } from "@/features/categories/models";
import { useCategoriesContext } from "@/features/categories/providers/Categories";
import { isSpanish } from "@/features/categories/utils";
import type { HabitFrequency, HabitKind } from "@/features/habits/models";
import { useHabitsContext } from "@/features/habits/providers/Habits";
import type { HabitFormValues, UseHabitDialogProps, UseHabitDialogResult } from "./types";
import { buildHabitFields, getInitialValues, isCountedFrequency, toggleWeekday } from "./utils";

/** Form state and save of the new/edit habit dialog */
export const useHabitDialog = ({
  open,
  habit,
  onClose,
}: UseHabitDialogProps): UseHabitDialogResult => {
  const { addHabit, updateHabit, isCreatingHabit, isUpdatingHabit, saveError, clearSaveError } =
    useHabitsContext();
  const { i18n } = useTranslation();
  const { categories, isLoading: isLoadingCategories } = useCategoriesContext();
  const spanish = isSpanish(i18n.resolvedLanguage);
  const categoryOptions = useMemo(
    () => categories.map((category) => toCategoryChip(category, spanish)),
    [categories, spanish]
  );
  const [values, setValues] = useState<HabitFormValues>(() => getInitialValues(habit));
  // `updatedAt` the form values come from; moves only when a conflict is reported, never on refetch
  const [baseUpdatedAt, setBaseUpdatedAt] = useState(habit?.updatedAt);
  const [wasOpen, setWasOpen] = useState(open);

  // Start from the habit's values (or blank) every time the dialog opens
  if (open !== wasOpen) {
    setWasOpen(open);
    if (open) {
      setValues(getInitialValues(habit));
      setBaseUpdatedAt(habit?.updatedAt);
    }
  }

  useEffect(() => {
    if (open) clearSaveError();
  }, [open, clearSaveError]);

  const update = useCallback((patch: Partial<HabitFormValues>) => {
    setValues((current) => ({ ...current, ...patch }));
  }, []);

  const onCountChange = useCallback((count: string) => {
    setValues((current) =>
      isCountedFrequency(current.frequency)
        ? { ...current, counts: { ...current.counts, [current.frequency]: count } }
        : current
    );
  }, []);

  const isSaving = isCreatingHabit || isUpdatingHabit;
  // A category that no longer exists (deleted elsewhere) is dropped on save, like the mobile app
  const knownCategoryId = categoryOptions.some((option) => option.id === values.categoryId)
    ? values.categoryId
    : null;
  const fields = buildHabitFields({
    ...values,
    categoryId: isLoadingCategories ? values.categoryId : knownCategoryId,
  });

  const onSubmit = useCallback(() => {
    if (!fields || isSaving) return;
    if (habit) {
      updateHabit(
        { habit, fields, baseUpdatedAt: baseUpdatedAt ?? habit.updatedAt },
        onClose,
        setBaseUpdatedAt
      );
    } else addHabit(fields, onClose);
  }, [addHabit, baseUpdatedAt, fields, habit, isSaving, onClose, updateHabit]);

  return {
    values: { ...values, categoryId: isLoadingCategories ? values.categoryId : knownCategoryId },
    categories: categoryOptions,
    isEdit: habit !== undefined,
    isSaving,
    canSave: fields !== null,
    error: saveError,
    onNameChange: (name) => update({ name }),
    onColorSelect: (color) => update({ color }),
    onIconSelect: (icon) => update({ icon }),
    onKindSelect: (kind: HabitKind) => update({ kind }),
    onFrequencySelect: (frequency: HabitFrequency) => update({ frequency }),
    onWeekdayToggle: (index) =>
      setValues((current) => ({ ...current, weekdays: toggleWeekday(current.weekdays, index) })),
    onCountChange,
    onTimeChange: (time) => update({ time }),
    onGoalChange: (goal) => update({ goal }),
    onEndDateChange: (endDate) => update({ endDate }),
    onCategorySelect: (categoryId) => update({ categoryId }),
    onSubmit,
  };
};
