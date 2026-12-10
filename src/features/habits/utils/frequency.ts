import type { TFunction } from "i18next";
import { HabitFrequency, type Frequency, type Habit } from "@/features/habits/models";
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

const clamp = (value: number, min: number, max: number): number =>
  Math.min(max, Math.max(min, value));

/**
 * Same normalization as mobile `Frequency.from`: empty weekday mask becomes daily, week times
 * 1..7, month 1..31, interval >= 1, weekdays_min times 1..days chosen. Only for logic: stored
 * values are not rewritten.
 */
export function normalizeFrequency(habit: Pick<Habit, "frequency" | "frequencyValue">): Frequency {
  const value = Math.trunc(habit.frequencyValue);
  const mask = value & (WEEKDAYS_MIN_FACTOR - 1);
  switch (habit.frequency) {
    case HabitFrequency.Weekdays:
      return mask === 0 ? { type: "daily" } : { type: "weekdays", mask };
    case HabitFrequency.WeekdaysMin:
      return mask === 0
        ? { type: "daily" }
        : {
            type: "weekdays_min",
            mask,
            times: clamp(value >> 7, 1, countWeekdays(mask)),
          };
    case HabitFrequency.Interval:
      return { type: "interval", days: Math.max(value, 1) };
    case HabitFrequency.Week:
      return { type: "week", times: clamp(value, 1, 7) };
    case HabitFrequency.Month:
      return { type: "month", times: clamp(value, 1, 31) };
    default:
      return { type: "daily" };
  }
}

/** @returns the `frequency` and `frequencyValue` to store for a frequency (mobile `storage`) */
export function frequencyStorage(frequency: Frequency): {
  frequency: HabitFrequency;
  frequencyValue: number;
} {
  switch (frequency.type) {
    case "weekdays":
      return { frequency: HabitFrequency.Weekdays, frequencyValue: frequency.mask };
    case "interval":
      return { frequency: HabitFrequency.Interval, frequencyValue: frequency.days };
    case "week":
      return { frequency: HabitFrequency.Week, frequencyValue: frequency.times };
    case "month":
      return { frequency: HabitFrequency.Month, frequencyValue: frequency.times };
    case "weekdays_min":
      return {
        frequency: HabitFrequency.WeekdaysMin,
        frequencyValue: encodeWeekdaysMin(frequency.mask, frequency.times),
      };
    default:
      return { frequency: HabitFrequency.Daily, frequencyValue: 1 };
  }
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
