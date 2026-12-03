import { HabitFrequency, type Habit } from "../models";
import { FREQUENCY_TEXT, WEEKDAY_SHORT_NAMES } from "./constants";

/**
 * @param mask - weekday bitmask, Monday = bit 0
 * @returns the chosen weekdays, Monday first
 */
export function getWeekdaysFromMask(mask: number): string[] {
  return WEEKDAY_SHORT_NAMES.filter((_, index) => (mask & (1 << index)) !== 0);
}

/** How often the habit repeats, in words ("Every day", "Mon, Wed, Fri", "3 times a week") */
export function getFrequencyLabel(habit: Pick<Habit, "frequency" | "frequencyValue">): string {
  switch (habit.frequency) {
    case HabitFrequency.Weekdays: {
      const days = getWeekdaysFromMask(habit.frequencyValue);
      if (days.length === 7) return FREQUENCY_TEXT.daily;
      return days.length > 0 ? days.join(", ") : FREQUENCY_TEXT.weekdaysNone;
    }
    case HabitFrequency.Interval:
      return FREQUENCY_TEXT.interval(habit.frequencyValue);
    case HabitFrequency.Week:
      return FREQUENCY_TEXT.week(habit.frequencyValue);
    case HabitFrequency.Month:
      return FREQUENCY_TEXT.month(habit.frequencyValue);
    default:
      return FREQUENCY_TEXT.daily;
  }
}
