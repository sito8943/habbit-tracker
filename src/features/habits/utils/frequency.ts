import type { TFunction } from "i18next";
import { HabitFrequency, type Habit } from "../models";
import { WEEKDAYS } from "./constants";

/** `weekdays_min` packs the weekday bitmask (7 bits) and the times a week: mask + times x 128 */
const WEEKDAYS_MIN_FACTOR = 128;

/** @returns the frequencyValue of "at least `times` of the days in `mask` each week" */
export function encodeWeekdaysMin(mask: number, times: number): number {
  return (mask & (WEEKDAYS_MIN_FACTOR - 1)) + times * WEEKDAYS_MIN_FACTOR;
}

/** @returns the weekday bitmask (Monday = bit 0) and the times a week of a `weekdays_min` value */
export function decodeWeekdaysMin(value: number): { mask: number; times: number } {
  return { mask: value % WEEKDAYS_MIN_FACTOR, times: Math.floor(value / WEEKDAYS_MIN_FACTOR) };
}

/** @returns how many weekdays the bitmask has on */
export function countWeekdays(mask: number): number {
  let count = 0;
  for (let index = 0; index < WEEKDAYS.length; index++) if (mask & (1 << index)) count++;
  return count;
}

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
    case HabitFrequency.WeekdaysMin: {
      const { mask, times } = decodeWeekdaysMin(habit.frequencyValue);
      return t("frequency.weekdaysMin", {
        count: times,
        days: getWeekdaysFromMask(mask, t).join(", "),
      });
    }
    default:
      return t("frequency.daily");
  }
}
