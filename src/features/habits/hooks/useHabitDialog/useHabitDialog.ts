import { useCallback, useEffect, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { toCategoryChip } from "@/features/categories/models";
import { useCategoriesContext } from "@/features/categories/providers/Categories";
import { categoryLanguage } from "@/features/categories/utils";
import type { HabitFrequency, HabitKind } from "@/features/habits/models";
import { useHabitsContext } from "@/features/habits/providers/Habits";
import type { HabitFormValues, UseHabitDialogProps, UseHabitDialogResult } from "./types";
import { HABIT_GOAL_MIN } from "./constants";
import {
  buildHabitFields,
  getInitialValues,
  isCountedFrequency,
  parseWholeNumber,
  toggleWeekday,
} from "./utils";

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
  const language = categoryLanguage(i18n.resolvedLanguage);
  const categoryOptions = useMemo(
    () => categories.map((category) => toCategoryChip(category, language)),
    [categories, language]
  );
  const [values, setValues] = useState<HabitFormValues>(() => getInitialValues(habit));
  // `updatedAt` the form values come from; moves only when a conflict is reported, never on refetch
  const [baseUpdatedAt, setBaseUpdatedAt] = useState(habit?.updatedAt);
  const [wasOpen, setWasOpen] = useState(open);
  // Validation is shown on blur or submit, never while typing
  const [nameTouched, setNameTouched] = useState(false);
  const [submitTried, setSubmitTried] = useState(false);
  // Counts the submits rejected for invalid fields; the dialog moves focus to the first one each time
  const [rejectedSubmits, setRejectedSubmits] = useState(0);

  // Start from the habit's values (or blank) every time the dialog opens
  if (open !== wasOpen) {
    setWasOpen(open);
    if (open) {
      setValues(getInitialValues(habit));
      setBaseUpdatedAt(habit?.updatedAt);
      setNameTouched(false);
      setSubmitTried(false);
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
    if (isSaving) return;
    if (!fields) {
      setSubmitTried(true);
      setRejectedSubmits((count) => count + 1);
      return;
    }
    if (habit) {
      updateHabit(
        { habit, fields, baseUpdatedAt: baseUpdatedAt ?? habit.updatedAt },
        onClose,
        setBaseUpdatedAt
      );
    } else addHabit(fields, onClose);
  }, [addHabit, baseUpdatedAt, fields, habit, isSaving, onClose, updateHabit]);

  const goalText = values.goal.trim();
  const goalInvalid =
    submitTried && goalText !== "" && parseWholeNumber(goalText, HABIT_GOAL_MIN) === null;

  return {
    values: { ...values, categoryId: isLoadingCategories ? values.categoryId : knownCategoryId },
    categories: categoryOptions,
    isEdit: habit !== undefined,
    isSaving,
    // Clears the moment the name is typed
    nameError: (nameTouched || submitTried) && values.name.trim() === "" ? "required" : null,
    goalInvalid,
    hasInvalidFields: submitTried && fields === null,
    rejectedSubmits,
    error: saveError,
    onNameChange: (name) => update({ name }),
    onNameBlur: () => setNameTouched(true),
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
