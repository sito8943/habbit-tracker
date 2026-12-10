import type { Habit, HabitFrequency } from "@/features/habits/models";
import type { CountedFrequency } from "./constants";

/** Raw field values; numbers stay text while the user types */
export type HabitFormValues = {
  name: string;
  color: string;
  frequency: HabitFrequency;
  /** Weekday bitmask, Monday = bit 0 (also the days of "at least N of these days") */
  weekdays: number;
  counts: Record<CountedFrequency, string>;
  /** `HH:mm` or empty */
  time: string;
  goal: string;
  /** `YYYY-MM-DD` or empty (no end) */
  endDate: string;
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
  isEdit: boolean;
  isSaving: boolean;
  canSave: boolean;
  error: Error | null;
  onNameChange: (name: string) => void;
  onColorSelect: (color: string) => void;
  onFrequencySelect: (frequency: HabitFrequency) => void;
  onWeekdayToggle: (index: number) => void;
  onCountChange: (count: string) => void;
  onTimeChange: (time: string) => void;
  onGoalChange: (goal: string) => void;
  onEndDateChange: (endDate: string) => void;
  onSubmit: () => void;
};
