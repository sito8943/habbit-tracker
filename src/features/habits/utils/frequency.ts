import type { TFunction } from "i18next";
import { HabitFrequency, type Habit } from "../models";
import { WEEKDAYS } from "./constants";

/**
 * @param mask - weekday bitmask, Monday = bit 0
 * @param t - `habits` translator
 * @returns the short names of the chosen weekdays, Monday first
 */
export function getWeekdaysFromMask(mask: number, t: TFunction<"habits">): string[] {
  return WEEKDAYS.filter((_, index) => (mask & (1 << index)) !== 0).map((day) =>
    t(`weekdays.short.${day}`)
  );
}

/**
 * How often the habit repeats, in words ("Every day", "Mon, Wed, Fri", "3 times a week")
 * @param t - `habits` translator
 */
export function getFrequencyLabel(
  habit: Pick<Habit, "frequency" | "frequencyValue">,
  t: TFunction<"habits">
): string {
  switch (habit.frequency) {
    case HabitFrequency.Weekdays: {
      const days = getWeekdaysFromMask(habit.frequencyValue, t);
      if (days.length === 7) return t("frequency.daily");
      return days.length > 0 ? days.join(", ") : t("frequency.weekdaysNone");
    }
    case HabitFrequency.Interval:
      return habit.frequencyValue <= 1
        ? t("frequency.daily")
        : t("frequency.interval", { count: habit.frequencyValue });
    case HabitFrequency.Week:
      return t("frequency.week", { count: habit.frequencyValue });
    case HabitFrequency.Month:
      return t("frequency.month", { count: habit.frequencyValue });
    default:
      return t("frequency.daily");
  }
}
