import type { Habit, HabitFrequency, HabitKind } from "@/features/habits/models";
import type { CategoryChipData } from "@/features/categories/models";
import type { CountedFrequency } from "./constants";

/** Raw field values; numbers stay text while the user types */
export type HabitFormValues = {
  name: string;
  color: string;
  /** Font Awesome name; null = default (also any name this app does not know, kept as is) */
  icon: string | null;
  kind: HabitKind;
  frequency: HabitFrequency;
  /** Weekday bitmask, Monday = bit 0 (also the days of "at least N of these days") */
  weekdays: number;
  counts: Record<CountedFrequency, string>;
  /** `HH:mm` or empty */
  time: string;
  goal: string;
  /** `YYYY-MM-DD` or empty (no end) */
  endDate: string;
  /** Id of the picked category; null = none */
  categoryId: number | null;
  /** First day it can end: the habit's start date, or today for a new habit */
  minEndDate: string;
};

export type UseHabitDialogProps = {
  open: boolean;
  /** The habit to edit; none to create one */
  habit?: Habit;
  onClose: () => void;
};

export type UseHabitDialogResult = {
  values: HabitFormValues;
  /** The user's categories, in list order, for the picker */
  categories: CategoryChipData[];
  isEdit: boolean;
  isSaving: boolean;
  /** Why the name cannot be saved yet; only after it was left (blur) or a save was tried */
  nameError: "required" | null;
  /** The goal text is not a whole number >= 1; only after a save was tried */
  goalInvalid: boolean;
  /** A save was tried and a field is wrong: shown at the top of the dialog */
  hasInvalidFields: boolean;
  /** How many submits were rejected for invalid fields (a change means "focus the first one") */
  rejectedSubmits: number;
  /** Server error of the last save, shown at the top of the dialog */
  error: Error | null;
  onNameChange: (name: string) => void;
  onNameBlur: () => void;
  onColorSelect: (color: string) => void;
  /** @param icon - the Font Awesome name to pick; null for the default */
  onIconSelect: (icon: string | null) => void;
  onKindSelect: (kind: HabitKind) => void;
  onFrequencySelect: (frequency: HabitFrequency) => void;
  onWeekdayToggle: (index: number) => void;
  onCountChange: (count: string) => void;
  onTimeChange: (time: string) => void;
  onGoalChange: (goal: string) => void;
  onEndDateChange: (endDate: string) => void;
  /** @param categoryId - the category to pick; null for none */
  onCategorySelect: (categoryId: number | null) => void;
  onSubmit: () => void;
};
