import { useCallback, useEffect, useState } from "react";
import type { HabitFrequency } from "@/features/habits/models";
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
  const [values, setValues] = useState<HabitFormValues>(() => getInitialValues(habit));
  const [wasOpen, setWasOpen] = useState(open);

  // Start from the habit's values (or blank) every time the dialog opens
  if (open !== wasOpen) {
    setWasOpen(open);
    if (open) setValues(getInitialValues(habit));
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
  const fields = buildHabitFields(values);

  const onSubmit = useCallback(() => {
    if (!fields || isSaving) return;
    if (habit) updateHabit({ habit, fields }, onClose);
    else addHabit(fields, onClose);
  }, [addHabit, fields, habit, isSaving, onClose, updateHabit]);

  return {
    values,
    isEdit: habit !== undefined,
    isSaving,
    canSave: fields !== null,
    error: saveError,
    onNameChange: (name) => update({ name }),
    onColorSelect: (color) => update({ color }),
    onFrequencySelect: (frequency: HabitFrequency) => update({ frequency }),
    onWeekdayToggle: (index) =>
      setValues((current) => ({ ...current, weekdays: toggleWeekday(current.weekdays, index) })),
    onCountChange,
    onTimeChange: (time) => update({ time }),
    onGoalChange: (goal) => update({ goal }),
    onEndDateChange: (endDate) => update({ endDate }),
    onSubmit,
  };
};
