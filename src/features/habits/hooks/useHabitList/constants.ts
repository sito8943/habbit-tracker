import { HabitFrequency, type Frequency } from "@/features/habits/models";
import type { HabitListOptions } from "./types";

/** Frequency families for sorting and filtering, in sort order (like mobile `FrequencyKind`) */
export const FrequencyKind = {
  Daily: "Daily",
  Weekdays: "Weekdays",
  MinOfDays: "MinOfDays",
  EveryNDays: "EveryNDays",
  PerWeek: "PerWeek",
  PerMonth: "PerMonth",
} as const;

export type FrequencyKind = (typeof FrequencyKind)[keyof typeof FrequencyKind];

export const FREQUENCY_KINDS = Object.values(FrequencyKind);

/** Sort of the habit list (like mobile `HabitSort`) */
export const HabitSort = {
  Default: "Default",
  Name: "Name",
  Status: "Status",
  Frequency: "Frequency",
} as const;

export type HabitSort = (typeof HabitSort)[keyof typeof HabitSort];

export const HABIT_SORTS = Object.values(HabitSort);

/** Status filter of the habit list (like mobile `StatusFilter`) */
export const StatusFilter = {
  All: "All",
  Pending: "Pending",
  Done: "Done",
} as const;

export type StatusFilter = (typeof StatusFilter)[keyof typeof StatusFilter];

export const STATUS_FILTERS = Object.values(StatusFilter);

/** How the Today habits are laid out: one row each, or a grid of cards */
export const HabitView = {
  List: "list",
  Grid: "grid",
} as const;

export type HabitView = (typeof HabitView)[keyof typeof HabitView];

export const HABIT_VIEWS = Object.values(HabitView);

/** Like mobile: time of day, no filters, one section per category */
export const DEFAULT_HABIT_LIST_OPTIONS: HabitListOptions = {
  sort: HabitSort.Default,
  status: StatusFilter.All,
  frequencies: [],
  categories: [],
  groupByCategory: true,
  view: HabitView.List,
};

export const HABIT_LIST_OPTIONS_STORAGE_KEY = "habit-list-options";

/** The stored frequency type (quit habits are normalized to daily) mapped to its family */
export const FREQUENCY_KIND_BY_TYPE: Record<Frequency["type"], FrequencyKind> = {
  [HabitFrequency.Daily]: FrequencyKind.Daily,
  [HabitFrequency.Weekdays]: FrequencyKind.Weekdays,
  [HabitFrequency.WeekdaysMin]: FrequencyKind.MinOfDays,
  [HabitFrequency.Interval]: FrequencyKind.EveryNDays,
  [HabitFrequency.Week]: FrequencyKind.PerWeek,
  [HabitFrequency.Month]: FrequencyKind.PerMonth,
};
