import type { TFunction } from "i18next";
import type { Habit, PeriodProgress, WeekStart } from "@/features/habits/models";
import { getFrequencyLabel } from "@/features/habits/utils/frequency";
import { WEEKDAYS } from "@/features/habits/utils/constants";
import { addDays, getWeekDays, parseDate } from "@/features/habits/utils/habits";
import { getPeriodLabel } from "@/features/habits/utils/period";
import { weekdayCounts } from "@/features/habits/utils/schedule";
import type { HeatCell } from "@/features/habits/hooks/useProgressSummary";
import { HABIT_SUBTITLE_SEPARATOR, LOGGED_HEAT_LEVEL } from "./constants";
import type { HabitGoalProgress, HabitPeriodProgress, WeekdayBar } from "./types";

/** "Every day · 08:00"; the time is left out when the habit has none */
export const getHabitSubtitle = (habit: Habit, t: TFunction<"habits">): string =>
  [getFrequencyLabel(habit, t), habit.time].filter(Boolean).join(HABIT_SUBTITLE_SEPARATOR);

/**
 * @param isGoodDay - whether the day counts: done for a build habit, clean for a quit one
 * @param todayDate - `YYYY-MM-DD`
 * @param weeks - columns to show; the last one holds today
 * @param weekStart - first day of each column
 */
export const buildHabitHeat = (
  isGoodDay: (day: string) => boolean,
  todayDate: string,
  weeks: number,
  weekStart: WeekStart
): HeatCell[] => {
  const firstDay = addDays(getWeekDays(todayDate, weekStart)[0], -7 * (weeks - 1));
  return Array.from({ length: weeks * 7 }, (_, index) => {
    const date = addDays(firstDay, index);
    const isFuture = date > todayDate;
    return {
      date,
      level: !isFuture && isGoodDay(date) ? LOGGED_HEAT_LEVEL : 0,
      isToday: date === todayDate,
      isFuture,
    };
  });
};

/** Monday = 0 … Sunday = 6 */
const getWeekdayIndex = (day: string): number => (parseDate(day).getDay() + 6) % 7;

/**
 * Days logged per weekday over the last `weeks` weeks up to today (relapses for a quit habit)
 * @param logged - days logged, `YYYY-MM-DD`
 * @param todayDate - `YYYY-MM-DD`
 * @param weeks - weeks counted
 * @param t - `habits` translator, for the weekday names
 */
export const getWeekdayBars = (
  logged: Set<string>,
  todayDate: string,
  weeks: number,
  t: TFunction<"habits">
): WeekdayBar[] => {
  const counts = weekdayCounts(logged, todayDate, weeks);
  const busiest = Math.max(...counts);
  const todayIndex = getWeekdayIndex(todayDate);
  return WEEKDAYS.map((day, index) => ({
    label: t(`weekdays.short.${day}`),
    count: counts[index],
    percent: busiest === 0 ? 0 : Math.round((counts[index] / busiest) * 100),
    isToday: index === todayIndex,
  }));
};

/**
 * @param goal - times (or days in a row, for a quit habit) to reach, if the habit has one
 * @param done - progress so far
 */
export const getGoalProgress = (
  goal: number | undefined,
  done: number
): HabitGoalProgress | null => {
  if (!goal || goal <= 0) return null;
  return {
    done,
    total: goal,
    percent: Math.min(100, Math.round((done / goal) * 100)),
    remaining: Math.max(0, goal - done),
  };
};

/**
 * @param period - progress of the current week/month, null for habits without one
 * @returns the progress with its bar fill and label
 */
export const getPeriodProgress = (
  period: PeriodProgress | null,
  t: TFunction<"habits">
): HabitPeriodProgress | null => {
  if (!period || period.target <= 0) return null;
  return {
    done: period.done,
    target: period.target,
    percent: Math.min(100, Math.round((period.done / period.target) * 100)),
    label: getPeriodLabel(period, t),
  };
};

/** "Mon 14 Dec": weekday, day and month in the language, like mobile `EEE d MMM` */
export const formatShortDate = (day: string, locale: string): string => {
  const parts = new Intl.DateTimeFormat(locale, {
    weekday: "short",
    day: "numeric",
    month: "short",
  }).formatToParts(parseDate(day));
  const part = (type: string) => parts.find((item) => item.type === type)?.value ?? "";
  return `${part("weekday")} ${part("day")} ${part("month")}`;
};

/** "Jan 5, 2027" in the language, like mobile `FormatStyle.MEDIUM` */
export const formatMediumDate = (day: string, locale: string): string =>
  new Intl.DateTimeFormat(locale, { dateStyle: "medium" }).format(parseDate(day));

/**
 * "Today", "Tomorrow" or a short date, plus the habit's time if it has one
 * @param next - next day to do the habit, `YYYY-MM-DD`
 * @param todayDate - `YYYY-MM-DD`
 */
export const getNextDueLabel = (
  next: string,
  todayDate: string,
  time: string | undefined,
  t: TFunction<"habits">,
  locale: string
): string => {
  const day =
    next === todayDate
      ? t("detail.nextToday")
      : next === addDays(todayDate, 1)
        ? t("detail.nextTomorrow")
        : formatShortDate(next, locale);
  return time ? `${day}${HABIT_SUBTITLE_SEPARATOR}${time}` : day;
};
