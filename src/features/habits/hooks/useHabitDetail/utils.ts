import type { Habit } from "../../models";
import { getFrequencyLabel } from "../../utils/frequency";
import { WEEKDAY_SHORT_NAMES } from "../../utils/constants";
import { addDays, getWeekDays, parseDate } from "../../utils/habits";
import type { HeatCell } from "../useProgressSummary";
import { HABIT_DETAIL_TEXT, LOGGED_HEAT_LEVEL } from "./constants";
import type { HabitGoalProgress, WeekdayBar } from "./types";

/** "Every day · 08:00"; the time is left out when the habit has none */
export const getHabitSubtitle = (habit: Habit): string =>
  [getFrequencyLabel(habit), habit.time].filter(Boolean).join(HABIT_DETAIL_TEXT.separator);

/**
 * @param logged - days done, `YYYY-MM-DD`
 * @param todayDate - `YYYY-MM-DD`
 * @param weeks - columns to show; the last one holds today
 */
export const buildHabitHeat = (
  logged: Set<string>,
  todayDate: string,
  weeks: number
): HeatCell[] => {
  const firstDay = addDays(getWeekDays(todayDate)[0], -7 * (weeks - 1));
  return Array.from({ length: weeks * 7 }, (_, index) => {
    const date = addDays(firstDay, index);
    const isFuture = date > todayDate;
    return {
      date,
      level: !isFuture && logged.has(date) ? LOGGED_HEAT_LEVEL : 0,
      isToday: date === todayDate,
      isFuture,
    };
  });
};

/** Monday = 0 … Sunday = 6 */
const getWeekdayIndex = (day: string): number => (parseDate(day).getDay() + 6) % 7;

/**
 * Days done per weekday over the last `weeks` weeks (the current week included)
 * @param logged - days done, `YYYY-MM-DD`
 * @param todayDate - `YYYY-MM-DD`
 */
export const getWeekdayBars = (
  logged: Set<string>,
  todayDate: string,
  weeks: number
): WeekdayBar[] => {
  const from = addDays(getWeekDays(todayDate)[0], -7 * (weeks - 1));
  const counts = WEEKDAY_SHORT_NAMES.map(() => 0);
  for (const day of logged) {
    if (day >= from && day <= todayDate) counts[getWeekdayIndex(day)]++;
  }
  const busiest = Math.max(...counts);
  const todayIndex = getWeekdayIndex(todayDate);
  return WEEKDAY_SHORT_NAMES.map((label, index) => ({
    label,
    count: counts[index],
    percent: busiest === 0 ? 0 : Math.round((counts[index] / busiest) * 100),
    isToday: index === todayIndex,
  }));
};

/**
 * @param goal - times to reach, if the habit has one
 * @param done - days done so far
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
