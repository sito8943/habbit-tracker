import {
  DEFAULT_HABIT_FREQUENCY_VALUE,
  DEFAULT_HABIT_KIND,
  HabitFrequency,
  HabitKind,
  type Habit,
} from "@/features/habits/models";
import type { HabitFields } from "@/features/habits/entities";
import { DEFAULT_HABIT_COLOR } from "@/features/habits/utils/constants";
import {
  COUNTED_FREQUENCY_LIMITS,
  DEFAULT_WEEKDAYS_MASK,
  HABIT_GOAL_MIN,
  type CountedFrequency,
} from "./constants";
import { today } from "@/features/habits/utils/habits";
import {
  countWeekdays,
  decodeWeekdaysMin,
  encodeWeekdaysMin,
} from "@/features/habits/utils/frequency";
import type { HabitFormValues } from "./types";

/** @returns whether the frequency is one that takes a number */
export const isCountedFrequency = (frequency: HabitFrequency): frequency is CountedFrequency =>
  frequency === HabitFrequency.Interval ||
  frequency === HabitFrequency.Week ||
  frequency === HabitFrequency.Month ||
  frequency === HabitFrequency.WeekdaysMin;

const defaultCounts = (): HabitFormValues["counts"] => ({
  [HabitFrequency.Interval]: String(COUNTED_FREQUENCY_LIMITS[HabitFrequency.Interval].initial),
  [HabitFrequency.Week]: String(COUNTED_FREQUENCY_LIMITS[HabitFrequency.Week].initial),
  [HabitFrequency.Month]: String(COUNTED_FREQUENCY_LIMITS[HabitFrequency.Month].initial),
  [HabitFrequency.WeekdaysMin]: String(
    COUNTED_FREQUENCY_LIMITS[HabitFrequency.WeekdaysMin].initial
  ),
});

/** @returns the habit's value kept inside the allowed range of its frequency */
const clampCount = (frequency: CountedFrequency, value: number): number => {
  const { min, max } = COUNTED_FREQUENCY_LIMITS[frequency];
  return Math.min(max, Math.max(min, Math.trunc(value)));
};

/**
 * @param habit - the habit to edit; none for a new one
 * @returns the dialog's starting values: the habit's, or "Every day" in blue
 */
export const getInitialValues = (habit?: Habit): HabitFormValues => {
  const base: HabitFormValues = {
    name: "",
    color: DEFAULT_HABIT_COLOR,
    icon: null,
    kind: DEFAULT_HABIT_KIND,
    frequency: HabitFrequency.Daily,
    weekdays: DEFAULT_WEEKDAYS_MASK,
    counts: defaultCounts(),
    time: "",
    goal: "",
    endDate: "",
    categoryId: null,
    minEndDate: today(),
  };
  if (!habit) return base;

  const values: HabitFormValues = {
    ...base,
    name: habit.name,
    color: habit.color,
    icon: habit.icon ?? null,
    kind: habit.kind,
    frequency: habit.frequency,
    time: habit.time ?? "",
    goal: habit.goal === undefined ? "" : String(habit.goal),
    endDate: habit.endDate ?? "",
    categoryId: habit.categoryId ?? null,
    minEndDate: habit.startDate,
  };
  if (habit.frequency === HabitFrequency.Weekdays && habit.frequencyValue > 0) {
    values.weekdays = habit.frequencyValue;
  }
  if (habit.frequency === HabitFrequency.WeekdaysMin) {
    const { mask, times } = decodeWeekdaysMin(habit.frequencyValue);
    if (mask > 0) values.weekdays = mask;
    values.counts[habit.frequency] = String(clampCount(habit.frequency, times));
  } else if (isCountedFrequency(habit.frequency)) {
    values.counts[habit.frequency] = String(clampCount(habit.frequency, habit.frequencyValue));
  }
  return values;
};

/** @returns the mask with the weekday (Monday = 0) switched on or off */
export const toggleWeekday = (mask: number, index: number): number => mask ^ (1 << index);

/** @returns the integer in the text when it is within the range, else null */
export const parseWholeNumber = (text: string, min: number, max = Infinity): number | null => {
  if (!/^\d+$/.test(text.trim())) return null;
  const value = Number(text);
  return value >= min && value <= max ? value : null;
};

/** @returns the frequencyValue the server stores, or null when the frequency's input is invalid */
export const getFrequencyValue = (values: HabitFormValues): number | null => {
  const { frequency } = values;
  if (frequency === HabitFrequency.Weekdays) return values.weekdays > 0 ? values.weekdays : null;
  if (frequency === HabitFrequency.WeekdaysMin) {
    const days = countWeekdays(values.weekdays);
    const times = parseWholeNumber(
      values.counts[frequency],
      COUNTED_FREQUENCY_LIMITS[frequency].min,
      days
    );
    return days > 0 && times !== null ? encodeWeekdaysMin(values.weekdays, times) : null;
  }
  if (isCountedFrequency(frequency)) {
    const { min, max } = COUNTED_FREQUENCY_LIMITS[frequency];
    return parseWholeNumber(values.counts[frequency], min, max);
  }
  return DEFAULT_HABIT_FREQUENCY_VALUE;
};

/**
 * @returns the habit fields to save, or null while the name is empty or a number is out of range
 */
export const buildHabitFields = (values: HabitFormValues): HabitFields | null => {
  const name = values.name.trim();
  // Quit habits are always daily (like mobile): the frequency inputs do not apply
  const isQuit = values.kind === HabitKind.Quit;
  const frequency = isQuit ? HabitFrequency.Daily : values.frequency;
  const frequencyValue = isQuit ? DEFAULT_HABIT_FREQUENCY_VALUE : getFrequencyValue(values);
  if (!name || frequencyValue === null) return null;

  const goalText = values.goal.trim();
  const goal = goalText === "" ? undefined : parseWholeNumber(goalText, HABIT_GOAL_MIN);
  if (goal === null) return null;

  // Native date inputs give `YYYY-MM-DD` or an empty text
  const endDate = values.endDate === "" ? undefined : values.endDate;
  if (
    endDate !== undefined &&
    (!/^\d{4}-\d{2}-\d{2}$/.test(endDate) || endDate < values.minEndDate)
  ) {
    return null;
  }

  return {
    name,
    color: values.color,
    icon: values.icon ?? undefined,
    kind: values.kind,
    frequency,
    frequencyValue,
    time: values.time === "" ? undefined : values.time,
    goal,
    endDate,
    categoryId: values.categoryId ?? undefined,
  };
};
