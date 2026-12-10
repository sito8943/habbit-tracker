import { HabitFrequency } from "@/features/habits/models";

/** Frequencies that take a number */
export type CountedFrequency =
  | typeof HabitFrequency.Interval
  | typeof HabitFrequency.Week
  | typeof HabitFrequency.Month
  | typeof HabitFrequency.WeekdaysMin;

/** Allowed range and starting value of each counted frequency (every 1 day is "Every day") */
export const COUNTED_FREQUENCY_LIMITS: Record<
  CountedFrequency,
  { min: number; max: number; initial: number }
> = {
  [HabitFrequency.Interval]: { min: 2, max: 365, initial: 2 },
  [HabitFrequency.Week]: { min: 1, max: 7, initial: 3 },
  [HabitFrequency.Month]: { min: 1, max: 31, initial: 10 },
  // The real maximum is the number of weekdays chosen (see getFrequencyValue)
  [HabitFrequency.WeekdaysMin]: { min: 1, max: 7, initial: 3 },
};

/** Monday to Friday (Monday = bit 0) */
export const DEFAULT_WEEKDAYS_MASK = 0b0011111;

export const HABIT_NAME_MAX_LENGTH = 100;
export const HABIT_GOAL_MIN = 1;
