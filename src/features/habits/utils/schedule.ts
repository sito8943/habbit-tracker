import { HabitFrequency, HabitKind, type Habit, type LogEntry } from "../models";
import { decodeWeekdaysMin } from "./frequency";
import {
  addDays,
  getBestStreak,
  getLoggedDays,
  getStreak,
  getWeekDays,
  isActive,
  parseDate,
  today,
} from "./habits";

type ScheduleHabit = Pick<Habit, "kind" | "frequency" | "frequencyValue" | "startDate" | "endDate">;

/** Monday = 0 ... Sunday = 6 */
const weekdayIndex = (day: string): number => (parseDate(day).getDay() + 6) % 7;

const inMask = (mask: number, day: string): boolean => (mask & (1 << weekdayIndex(day))) !== 0;

/** Monday of the week holding `day` */
const weekOf = (day: string): string => getWeekDays(day)[0];

/** @returns the last day that counts: `day`, or the end day when it has passed */
export function lastCountedDay(habit: Pick<Habit, "endDate">, day: string): string {
  return habit.endDate && habit.endDate < day ? habit.endDate : day;
}

/** Over: its end day has passed */
export function isEnded(habit: Pick<Habit, "endDate">, day: string = today()): boolean {
  return Boolean(habit.endDate) && day > (habit.endDate as string);
}

/** Flexible habits (N per week/month, at least N of some days) are never due on a given day */
export function isFlexible(habit: Pick<ScheduleHabit, "kind" | "frequency">): boolean {
  if (habit.kind === HabitKind.Quit) return false;
  return (
    habit.frequency === HabitFrequency.Week ||
    habit.frequency === HabitFrequency.Month ||
    habit.frequency === HabitFrequency.WeekdaysMin
  );
}

/**
 * Expected on `day` (same rules as the mobile app). Quit habits are daily. Flexible habits are
 * never due: they count only on the days they are done.
 * @param logged - days logged for the habit
 */
export function isDue(habit: ScheduleHabit, logged: Set<string>, day: string): boolean {
  if (!isActive(habit, day)) return false;
  if (habit.kind === HabitKind.Build && logged.has(day)) return true;
  if (habit.kind === HabitKind.Quit) return true;
  switch (habit.frequency) {
    case HabitFrequency.Weekdays:
      return inMask(habit.frequencyValue, day);
    case HabitFrequency.Interval: {
      const previous = [...logged]
        .filter((d) => d < day)
        .sort()
        .pop();
      if (previous === undefined) return true;
      const gap = Math.round((parseDate(day).getTime() - parseDate(previous).getTime()) / 864e5);
      return gap >= habit.frequencyValue;
    }
    case HabitFrequency.Week:
    case HabitFrequency.Month:
    case HabitFrequency.WeekdaysMin:
      return false;
    default:
      return true;
  }
}

/** Days logged that count for the habit up to `day`, grouped by their week */
const countByWeek = (logged: Set<string>, mask: number, day: string): Map<string, number> => {
  const counts = new Map<string, number>();
  for (const date of logged) {
    if (date > day || !inMask(mask, date)) continue;
    const week = weekOf(date);
    counts.set(week, (counts.get(week) ?? 0) + 1);
  }
  return counts;
};

/** First day that counts: start date, or an earlier day logged afterwards */
const firstDay = (habit: Pick<Habit, "startDate">, logged: Set<string>): string =>
  [habit.startDate, ...logged].filter(Boolean).sort()[0] ?? today();

/**
 * Weeks in a row, up to the week of `day`, with at least N of the chosen weekdays done. The current
 * week counts once complete; until then the streak lives on the previous ones. Frozen at the end
 * day.
 */
export function getWeekdaysMinStreak(
  habit: Pick<Habit, "frequencyValue" | "startDate" | "endDate">,
  logged: Set<string>,
  day: string = today()
): { current: number; best: number } {
  const { mask, times } = decodeWeekdaysMin(habit.frequencyValue);
  const last = lastCountedDay(habit, day);
  const counts = countByWeek(logged, mask, last);
  const first = weekOf(firstDay(habit, logged));
  const currentWeek = weekOf(last);
  const met = (week: string) => (counts.get(week) ?? 0) >= times;

  let week = met(currentWeek) ? currentWeek : addDays(currentWeek, -7);
  let current = 0;
  while (week >= first && met(week)) {
    current++;
    week = addDays(week, -7);
  }

  let best = 0;
  let run = 0;
  for (week = currentWeek; week >= first; week = addDays(week, -7)) {
    if (met(week)) {
      run++;
      best = Math.max(best, run);
    } else if (week !== currentWeek) run = 0;
  }
  return { current, best: Math.max(best, current) };
}

/**
 * Current streak of a habit as of `day`: weeks for "at least N of these days", days otherwise.
 * Freezes at the end day.
 */
export function getHabitStreak(habit: Habit, logs: LogEntry[], day: string = today()): number {
  const logged = getLoggedDays(logs, habit.id);
  if (habit.kind === HabitKind.Build && habit.frequency === HabitFrequency.WeekdaysMin) {
    return getWeekdaysMinStreak(habit, logged, day).current;
  }
  return getStreak(logs, habit.id, lastCountedDay(habit, day));
}

/** Best streak of a habit: weeks for "at least N of these days", days otherwise */
export function getHabitBestStreak(habit: Habit, logs: LogEntry[], day: string = today()): number {
  const logged = getLoggedDays(logs, habit.id);
  if (habit.kind === HabitKind.Build && habit.frequency === HabitFrequency.WeekdaysMin) {
    return getWeekdaysMinStreak(habit, logged, day).best;
  }
  return getBestStreak(logs, habit.id);
}
