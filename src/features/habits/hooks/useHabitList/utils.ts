import type { TFunction } from "i18next";
import type { CSSProperties } from "react";
import type { CategoryChipData } from "@/features/categories/models";
import type { Habit, LogEntry, StreakUnit, WeekStart } from "@/features/habits/models";
import { getLoggedDays, isLogged, isQuitHabit } from "@/features/habits/utils/habits";
import { getPeriodLabel } from "@/features/habits/utils/period";
import { createHabitSchedule } from "@/features/habits/utils/schedule";
import {
  DEFAULT_HABIT_LIST_OPTIONS,
  FREQUENCY_KIND_BY_TYPE,
  FREQUENCY_KINDS,
  HABIT_SORTS,
  HABIT_VIEWS,
  HabitSort,
  STATUS_FILTERS,
  StatusFilter,
} from "./constants";
import type {
  HabitListGroup,
  HabitListItemViewModel,
  HabitListOptions,
  HabitListRowFields,
} from "./types";

/** Habit color as a CSS variable, so styles.css decides where it goes */
export const createHabitStyle = (habitColor: string): CSSProperties =>
  ({ "--habit-color": habitColor }) as CSSProperties;

/** "3-day streak", "2-week streak"... by what the streak counts */
export const getStreakLabel = (
  streak: number,
  unit: StreakUnit,
  t: TFunction<"habits">,
  isQuit = false
): string => {
  // Quit habits always say how many days are clean, even none (like mobile)
  if (isQuit) return t("streak", { count: streak, context: "clean" });
  return streak > 0 ? t("streak", { count: streak, context: unit }) : t("list.noStreak");
};

export const mapHabitToListItem = (
  habit: Habit,
  logs: LogEntry[],
  selectedDate: string,
  selectedHabitId: number | null,
  t: TFunction<"habits">,
  weekStart: WeekStart,
  category?: CategoryChipData
): HabitListItemViewModel => {
  const schedule = createHabitSchedule(habit, getLoggedDays(logs, habit.id), weekStart);
  const { current: streak, unit } = schedule.streak();
  const isQuit = isQuitHabit(habit);
  const done = schedule.isDone(selectedDate);
  const period = schedule.periodProgress(selectedDate);
  return {
    id: habit.id,
    name: habit.name,
    icon: habit.icon,
    time: habit.time,
    category,
    done,
    frequency: FREQUENCY_KIND_BY_TYPE[schedule.frequency.type],
    // Like mobile: open for the day, or a build habit already done (quota met by this very log)
    open: schedule.isOpen(selectedDate) || (done && !isQuit),
    streak,
    streakLabel: getStreakLabel(streak, unit, t, isQuit),
    periodLabel: period ? getPeriodLabel(period, t) : null,
    isQuit,
    logged: isLogged(logs, habit.id, selectedDate),
    selected: habit.id === selectedHabitId,
    checkLabel: t(isQuit ? "list.markRelapse" : "list.markDone", { name: habit.name }),
    style: createHabitStyle(habit.color),
  };
};

/** Timed habits first, earliest first; the rest keep their order (stable, like mobile) */
export const sortByTime = <T extends { time?: string }>(rows: readonly T[]): T[] =>
  [...rows].sort((a, b) => {
    if (a.time === b.time) return 0;
    if (!a.time) return 1;
    if (!b.time) return -1;
    return a.time < b.time ? -1 : 1;
  });

const compareText = (a: string, b: string): number => (a < b ? -1 : a > b ? 1 : 0);

/**
 * Filters then sorts `rows`, which arrive in the default order (ties keep it). Like mobile
 * `HabitListOptions.apply`.
 */
export const applyHabitListOptions = <T extends HabitListRowFields>(
  rows: readonly T[],
  options: HabitListOptions
): T[] => {
  const filtered = rows.filter((row) => {
    if (options.status === StatusFilter.Pending && row.done) return false;
    if (options.status === StatusFilter.Done && !row.done) return false;
    if (options.frequencies.length > 0 && !options.frequencies.includes(row.frequency)) {
      return false;
    }
    return options.categories.length === 0 || options.categories.includes(row.category?.id ?? null);
  });
  switch (options.sort) {
    case HabitSort.Name:
      return filtered.sort((a, b) => compareText(a.name.toLowerCase(), b.name.toLowerCase()));
    case HabitSort.Status:
      // Pending first
      return filtered.sort((a, b) => Number(a.done) - Number(b.done));
    case HabitSort.Frequency:
      return filtered.sort(
        (a, b) => FREQUENCY_KINDS.indexOf(a.frequency) - FREQUENCY_KINDS.indexOf(b.frequency)
      );
    default:
      return filtered;
  }
};

/**
 * `rows` split by category, in `categories` order, "no category" last. Rows whose category is
 * unknown count as "no category". Empty groups are dropped.
 */
export const groupByCategory = <T extends Pick<HabitListRowFields, "category">>(
  rows: readonly T[],
  categories: readonly CategoryChipData[]
): HabitListGroup<T>[] => {
  const known = new Set(categories.map((category) => category.id));
  const idOf = (row: T): number | null =>
    row.category && known.has(row.category.id) ? row.category.id : null;
  const groups: HabitListGroup<T>[] = categories.map((category) => ({
    category,
    rows: rows.filter((row) => idOf(row) === category.id),
  }));
  groups.push({ category: null, rows: rows.filter((row) => idOf(row) === null) });
  return groups.filter((group) => group.rows.length > 0);
};

/** Number of filters on, sort and grouping not included (the badge of the options button) */
export const countActiveFilters = (options: HabitListOptions): number =>
  (options.status !== StatusFilter.All ? 1 : 0) +
  (options.frequencies.length > 0 ? 1 : 0) +
  (options.categories.length > 0 ? 1 : 0);

/** Sort, filters and grouping are the defaults; the view is a layout choice and does not count */
export const isDefaultHabitListOptions = (options: HabitListOptions): boolean =>
  options.sort === DEFAULT_HABIT_LIST_OPTIONS.sort &&
  options.status === DEFAULT_HABIT_LIST_OPTIONS.status &&
  options.frequencies.length === 0 &&
  options.categories.length === 0 &&
  options.groupByCategory === DEFAULT_HABIT_LIST_OPTIONS.groupByCategory;

const isOneOf = <T extends string>(values: readonly T[], value: unknown): value is T =>
  typeof value === "string" && (values as readonly string[]).includes(value);

/** Options read from storage: anything unknown or malformed falls back to the default */
export const normalizeHabitListOptions = (raw: unknown): HabitListOptions => {
  if (typeof raw !== "object" || raw === null) return DEFAULT_HABIT_LIST_OPTIONS;
  const value = raw as Record<string, unknown>;
  const frequencies = Array.isArray(value.frequencies)
    ? FREQUENCY_KINDS.filter((kind) => (value.frequencies as unknown[]).includes(kind))
    : [];
  const categories = Array.isArray(value.categories)
    ? [...new Set(value.categories.filter((id) => id === null || Number.isInteger(id)))]
    : [];
  return {
    sort: isOneOf(HABIT_SORTS, value.sort) ? value.sort : DEFAULT_HABIT_LIST_OPTIONS.sort,
    status: isOneOf(STATUS_FILTERS, value.status)
      ? value.status
      : DEFAULT_HABIT_LIST_OPTIONS.status,
    frequencies,
    categories: categories as (number | null)[],
    groupByCategory:
      typeof value.groupByCategory === "boolean"
        ? value.groupByCategory
        : DEFAULT_HABIT_LIST_OPTIONS.groupByCategory,
    view: isOneOf(HABIT_VIEWS, value.view) ? value.view : DEFAULT_HABIT_LIST_OPTIONS.view,
  };
};

/**
 * A remembered category that no habit uses any more has no choice to clear it: ignore it (like
 * mobile). `known`: ids of the categories offered, `null` when "no category" is offered.
 */
export const keepKnownCategories = (
  options: HabitListOptions,
  known: ReadonlySet<number | null>
): HabitListOptions => {
  const categories = options.categories.filter((id) => known.has(id));
  return categories.length === options.categories.length ? options : { ...options, categories };
};

/** `values` without `value` when it is in, with it when it is not */
export const toggleValue = <T>(values: readonly T[], value: T): T[] =>
  values.includes(value) ? values.filter((item) => item !== value) : [...values, value];
