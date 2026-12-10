import {
  DEFAULT_WEEK_START,
  HabitKind,
  StreakUnit,
  WeekStart,
  type Frequency,
  type Habit,
  type LogEntry,
  type PeriodProgress,
  type Streak,
} from "@/features/habits/models";
import { normalizeFrequency } from "./frequency";
import { addDays, parseDate, today } from "./habits";

/** Port of mobile `HabitSchedule` (core/model/Schedule.kt): same rules, same results */

type ScheduleHabit = Pick<
  Habit,
  "kind" | "frequency" | "frequencyValue" | "startDate" | "endDate" | "goal"
>;

export interface HabitSchedule {
  readonly habit: ScheduleHabit;
  /** Days logged (`YYYY-MM-DD`); for a quit habit, the relapses */
  readonly logs: ReadonlySet<string>;
  /** First day that counts: creation, or an earlier day logged afterwards */
  readonly start: string;
  /** Last day that counts, or null if it never ends */
  readonly end: string | null;
  /** The frequency after normalizing; quit habits are always daily */
  readonly frequency: Frequency;
  readonly isFlexible: boolean;
  /** Between the start and the end day (both included) */
  isActive(day: string): boolean;
  /** Over: its end day has passed */
  isEnded(day?: string): boolean;
  /** Build: logged that day. Quit: no relapse that day */
  isDone(day: string): boolean;
  /** Expected on `day`. Flexible habits are never required on a given day */
  isDue(day: string): boolean;
  /** Worth listing as "for today": due, or a flexible habit whose quota is still open */
  isOpen(day: string): boolean;
  /** Next day from `day` on (inclusive) a build habit is still to be done; null if none */
  nextDue(day?: string): string | null;
  periodProgress(day: string): PeriodProgress | null;
  /** Streaks freeze on the end day */
  streak(day?: string): Streak;
  /** Build: times done in total. Quit: current days in a row without a relapse */
  goalProgress(day?: string): number;
  goalReached(day?: string): boolean;
  /** The day itself, or the end day when it has passed */
  lastCounted(day?: string): string;
}

const NEXT_DUE_LOOKAHEAD = 400;

/** Monday = 0 ... Sunday = 6 */
const weekdayIndex = (day: string): number => (parseDate(day).getDay() + 6) % 7;

const inMask = (mask: number, day: string): boolean => (mask & (1 << weekdayIndex(day))) !== 0;

const daysBetween = (from: string, to: string): number =>
  Math.round((parseDate(to).getTime() - parseDate(from).getTime()) / 864e5);

const maxOf = (days: Iterable<string>): string | null => {
  let max: string | null = null;
  for (const day of days) if (max === null || day > max) max = day;
  return max;
};

/** First day of the month holding `day` */
const monthOf = (day: string): string => `${day.slice(0, 8)}01`;

/** First day of the month before the one that starts on `monthStart` */
const previousMonth = (monthStart: string): string => addDays(monthStart, -1).slice(0, 8) + "01";

/** First day of the week holding `day` */
const weekOf = (day: string, weekStart: WeekStart): string => {
  const first = weekStart === WeekStart.Monday ? 0 : 6;
  return addDays(day, -((weekdayIndex(day) - first + 7) % 7));
};

/**
 * @param habit - the habit (its frequency is normalized, stored values are not touched)
 * @param logs - days logged for the habit; for a quit habit, the relapses
 * @param weekStart - first day of the week for N-per-week habits
 */
export function createHabitSchedule(
  habit: ScheduleHabit,
  logs: Iterable<string>,
  weekStart: WeekStart = DEFAULT_WEEK_START
): HabitSchedule {
  const logged: ReadonlySet<string> = new Set(logs);
  const isQuit = habit.kind === HabitKind.Quit;
  const frequency: Frequency = isQuit ? { type: "daily" } : normalizeFrequency(habit);
  const start = [habit.startDate, ...logged].filter(Boolean).sort()[0] ?? today();
  const end = habit.endDate || null;
  const isFlexible =
    frequency.type === "week" || frequency.type === "month" || frequency.type === "weekdays_min";

  const week = (day: string) => weekOf(day, weekStart);
  const loggedUpTo = (day: string): string[] => [...logged].filter((d) => d <= day);

  const isActive = (day: string) => day >= start && (end === null || day <= end);
  const lastCounted = (day: string = today()) => (end !== null && end < day ? end : day);

  const periodProgress = (day: string): PeriodProgress | null => {
    switch (frequency.type) {
      case "week":
        return {
          done: [...logged].filter((d) => week(d) === week(day)).length,
          target: frequency.times,
          unit: StreakUnit.Weeks,
        };
      case "month":
        return {
          done: [...logged].filter((d) => monthOf(d) === monthOf(day)).length,
          target: frequency.times,
          unit: StreakUnit.Months,
        };
      case "weekdays_min":
        return {
          done: [...logged].filter((d) => inMask(frequency.mask, d) && week(d) === week(day))
            .length,
          target: frequency.times,
          unit: StreakUnit.Weeks,
        };
      default:
        return null;
    }
  };

  const isDue = (day: string): boolean => {
    if (!isActive(day)) return false;
    if (habit.kind === HabitKind.Build && logged.has(day)) return true;
    switch (frequency.type) {
      case "daily":
        return true;
      case "weekdays":
        return inMask(frequency.mask, day);
      case "interval": {
        const last = maxOf([...logged].filter((d) => d < day));
        return last === null || daysBetween(last, day) >= frequency.days;
      }
      default:
        return false;
    }
  };

  const isOpen = (day: string): boolean => {
    if (isDue(day)) return true;
    if (!isFlexible || !isActive(day)) return false;
    if (frequency.type === "weekdays_min" && !inMask(frequency.mask, day)) return false;
    const progress = periodProgress(day);
    return progress !== null && progress.done < progress.target;
  };

  const nextDue = (day: string = today()): string | null => {
    if (isQuit) return null;
    let cursor = day > start ? day : start;
    for (let i = 0; i < NEXT_DUE_LOOKAHEAD; i++, cursor = addDays(cursor, 1)) {
      if (end !== null && cursor > end) return null;
      if (!logged.has(cursor) && isOpen(cursor)) return cursor;
    }
    return null;
  };

  /** Days without a relapse, the day included if it is clean so far */
  const cleanDays = (day: string): number => {
    const from = maxOf(loggedUpTo(day)) ?? addDays(start, -1);
    return Math.max(0, daysBetween(from, day));
  };

  const bestClean = (day: string): number => {
    const relapses = loggedUpTo(day).sort();
    let best = 0;
    let previous = addDays(start, -1);
    for (const relapse of relapses) {
      best = Math.max(best, daysBetween(previous, relapse) - 1);
      previous = relapse;
    }
    return Math.max(best, daysBetween(previous, day));
  };

  const scheduledDaysStreak = (mask: number, day: string): Streak => {
    let best = 0;
    let run = 0;
    // Walk forward for the best run, backward for the current one
    for (let cursor = start; cursor <= day; cursor = addDays(cursor, 1)) {
      if (!inMask(mask, cursor)) continue;
      if (logged.has(cursor)) run++;
      else if (cursor !== day) run = 0;
      best = Math.max(best, run);
    }
    let current = 0;
    for (let cursor = day; cursor >= start; cursor = addDays(cursor, -1)) {
      if (!inMask(mask, cursor)) continue;
      if (logged.has(cursor)) current++;
      else if (cursor !== day) break; // today still has the rest of the day
    }
    return { current, best: Math.max(best, current), unit: StreakUnit.Days };
  };

  /** Completions in a row with gaps of at most `every` days; alive while the next is not overdue */
  const intervalStreak = (every: number, day: string): Streak => {
    const done = loggedUpTo(day).sort();
    let best = 0;
    let run = 0;
    let previous: string | null = null;
    for (const d of done) {
      run = previous !== null && daysBetween(previous, d) <= every ? run + 1 : 1;
      best = Math.max(best, run);
      previous = d;
    }
    const alive = previous !== null && daysBetween(previous, day) <= every;
    return { current: alive ? run : 0, best, unit: StreakUnit.Times };
  };

  const periodStreak = (
    day: string,
    target: number,
    unit: StreakUnit,
    periodOf: (d: string) => string,
    counts: (d: string) => boolean = () => true
  ): Streak => {
    const perPeriod = new Map<string, number>();
    for (const d of loggedUpTo(day)) {
      if (!counts(d)) continue;
      const period = periodOf(d);
      perPeriod.set(period, (perPeriod.get(period) ?? 0) + 1);
    }
    const step = (period: string) =>
      unit === StreakUnit.Weeks ? addDays(period, -7) : previousMonth(period);
    const met = (period: string) => (perPeriod.get(period) ?? 0) >= target;
    const first = periodOf(start);
    const currentPeriod = periodOf(day);
    // The current period counts once complete; until then the streak lives on the previous ones
    let period = met(currentPeriod) ? currentPeriod : step(currentPeriod);
    let current = 0;
    while (period >= first && met(period)) {
      current++;
      period = step(period);
    }
    let best = 0;
    let run = 0;
    for (period = currentPeriod; period >= first; period = step(period)) {
      if (met(period)) {
        run++;
        best = Math.max(best, run);
      } else if (period !== currentPeriod) run = 0;
    }
    return { current, best: Math.max(best, current), unit };
  };

  const streakOf = (today_: string): Streak => {
    const day = lastCounted(today_);
    if (isQuit) {
      return { current: cleanDays(day), best: bestClean(day), unit: StreakUnit.Days };
    }
    switch (frequency.type) {
      case "daily":
        return {
          current: streak(logged, day),
          best: bestStreak(logged),
          unit: StreakUnit.Days,
        };
      case "weekdays":
        return scheduledDaysStreak(frequency.mask, day);
      case "interval":
        return intervalStreak(frequency.days, day);
      case "week":
        return periodStreak(day, frequency.times, StreakUnit.Weeks, week);
      case "month":
        return periodStreak(day, frequency.times, StreakUnit.Months, monthOf);
      case "weekdays_min":
        return periodStreak(day, frequency.times, StreakUnit.Weeks, week, (d) =>
          inMask(frequency.mask, d)
        );
    }
  };

  const goalProgress = (day: string = today()): number =>
    isQuit ? cleanDays(lastCounted(day)) : loggedUpTo(day).length;

  return {
    habit,
    logs: logged,
    start,
    end,
    frequency,
    isFlexible,
    isActive,
    isEnded: (day = today()) => end !== null && day > end,
    isDone: (day) => (isQuit ? isActive(day) && !logged.has(day) : logged.has(day)),
    isDue,
    isOpen,
    nextDue,
    periodProgress,
    streak: (day = today()) => streakOf(day),
    goalProgress,
    goalReached: (day = today()) =>
      habit.goal !== undefined && habit.goal !== null ? goalProgress(day) >= habit.goal : false,
    lastCounted,
  };
}

/**
 * One schedule per habit, with the days each one was logged
 * @returns the schedules in the order of `habits`
 */
export function createSchedules(
  habits: Habit[],
  logs: LogEntry[],
  weekStart: WeekStart = DEFAULT_WEEK_START
): HabitSchedule[] {
  const byHabit = new Map<number, string[]>();
  for (const log of logs) {
    const days = byHabit.get(log.habitId);
    if (days) days.push(log.logDate);
    else byHabit.set(log.habitId, [log.logDate]);
  }
  return habits.map((habit) => createHabitSchedule(habit, byHabit.get(habit.id) ?? [], weekStart));
}

/**
 * Consecutive days with a log, walking back from `day`. A streak stays alive until the day is
 * over: if `day` is not logged yet, it counts from the day before.
 */
export function streak(logged: ReadonlySet<string>, day: string): number {
  let cursor = logged.has(day) ? day : addDays(day, -1);
  let count = 0;
  while (logged.has(cursor)) {
    count++;
    cursor = addDays(cursor, -1);
  }
  return count;
}

/** Longest run of consecutive logged days ever */
export function bestStreak(logged: ReadonlySet<string>): number {
  let best = 0;
  for (const day of logged) {
    if (logged.has(addDays(day, -1))) continue; // not the start of a run
    let length = 0;
    for (let cursor = day; logged.has(cursor); cursor = addDays(cursor, 1)) length++;
    best = Math.max(best, length);
  }
  return best;
}

/** Logs per weekday in the last `weeks` weeks up to `day`, Monday first */
export function weekdayCounts(
  logged: Iterable<string>,
  day: string = today(),
  weeks = 12
): number[] {
  const from = addDays(day, -7 * weeks + 1);
  const counts = [0, 0, 0, 0, 0, 0, 0];
  for (const d of logged) if (d >= from && d <= day) counts[weekdayIndex(d)]++;
  return counts;
}

/**
 * Share of the habits due on `day` that are done (0..1), or null if nothing was due. Drives the
 * day strip, the dots and the "perfect days" streak.
 */
export function dayCompletion(schedules: HabitSchedule[], day: string): number | null {
  const due = schedules.filter((schedule) => schedule.isDue(day));
  if (due.length === 0) return null;
  return due.filter((schedule) => schedule.isDone(day)).length / due.length;
}

/** Consecutive days where everything due was done; days with nothing due are skipped */
export function perfectDaysStreak(
  completion: (day: string) => number | null,
  day: string = today(),
  limit = 366
): number {
  let count = 0;
  let cursor = day;
  for (let i = 0; i < limit; i++, cursor = addDays(cursor, -1)) {
    const value = completion(cursor);
    if (value === null) continue;
    if (value === 1) count++;
    else if (cursor !== day) return count; // today still has time
  }
  return count;
}
