import type { TFunction } from "i18next";
import type { Habit, WeekStart } from "@/features/habits/models";
import { getFrequencyLabel } from "@/features/habits/utils/frequency";
import { WEEKDAYS } from "@/features/habits/utils/constants";
import { addDays, getWeekDays, parseDate } from "@/features/habits/utils/habits";
import { weekdayCounts } from "@/features/habits/utils/schedule";
import type { HeatCell } from "@/features/habits/hooks/useProgressSummary";
import { HABIT_SUBTITLE_SEPARATOR, LOGGED_HEAT_LEVEL } from "./constants";
import type { HabitGoalProgress, WeekdayBar } from "./types";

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
