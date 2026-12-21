import type { CSSProperties } from "react";
import type { CategoryChipData } from "@/features/categories/models";
import type { FrequencyKind, HabitSort, HabitView, StatusFilter } from "./constants";

/**
 * How the Today list is shown (like mobile `HabitListOptions`). Empty `frequencies`/`categories`
 * mean "all"; `categories` holds category ids, `null` stands for "no category".
 */
export type HabitListOptions = {
  sort: HabitSort;
  status: StatusFilter;
  frequencies: readonly FrequencyKind[];
  categories: readonly (number | null)[];
  /** One section per category (when there are categories) */
  groupByCategory: boolean;
  /** Rows or a grid of cards (not a filter: it does not count as a change from the default) */
  view: HabitView;
};

/** What sorting, filtering and grouping read of a list row */
export type HabitListRowFields = {
  name: string;
  /** Build: logged that day. Quit: no relapse that day */
  done: boolean;
  frequency: FrequencyKind;
  /** The habit's category; none when it has none or it no longer exists */
  category?: CategoryChipData;
};

/** Rows of one category, for the sections of the grouped list */
export type HabitListGroup<T> = {
  /** `null` = "no category" */
  category: CategoryChipData | null;
  rows: T[];
};

export type HabitListItemViewModel = {
  id: number;
  name: string;
  /** Font Awesome name; none = default icon */
  icon?: string;
  /** Time of day (`HH:mm`), when the habit has one */
  time?: string;
  /** The habit's category; none when it has none or it no longer exists */
  category?: CategoryChipData;
  streak: number;
  streakLabel: string;
  /** "2/3 this week" for week/month habits; null for the rest */
  periodLabel: string | null;
  /** Quit habit: `logged` is a relapse, the streak counts clean days */
  isQuit: boolean;
  /** Build: logged on the selected day. Quit: no relapse that day (counts as done) */
  done: boolean;
  frequency: FrequencyKind;
  /** Listed as "for the day": due, or a flexible habit whose quota is still open (or done) */
  open: boolean;
  /** Logged on the selected day: done for a build habit, a relapse for a quit one */
  logged: boolean;
  selected: boolean;
  checkLabel: string;
  /** Sets `--habit-color` for the tile and the check */
  style: CSSProperties;
};

export type HabitListCategoryChoice = {
  /** `null` = "no category" */
  id: number | null;
  /** Empty for "no category" (the menu has its own text) */
  category: CategoryChipData | null;
};

export type UseHabitListResult = {
  /** Habits for the selected day after the user's sort and filters */
  items: HabitListItemViewModel[];
  /** `items` in one section per category; one section without a category when not grouped */
  groups: HabitListGroup<HabitListItemViewModel>[];
  isGrouped: boolean;
  /** Habits not expected on the selected day (other weekdays, not due yet, quota met) */
  others: HabitListItemViewModel[];
  /** The habits loaded and there are none (not even for other days); false while loading or failed */
  isEmpty: boolean;
  /** Nothing listed for the day: nothing is due, or the filters hide it all */
  emptyReason: "nothingDue" | "noMatch" | null;
  /** Every habit listed for the day is done */
  allDone: boolean;
  options: HabitListOptions;
  onOptionsChange: (options: HabitListOptions) => void;
  /** Back to the default sort, filters and grouping (the view stays) */
  clearFilters: () => void;
  /** Filters on (sort not included), for the badge */
  activeFilters: number;
  isDefaultOptions: boolean;
  categoryChoices: HabitListCategoryChoice[];
  hasCategories: boolean;
  error: Error | null;
  isSyncing: boolean;
  /** Reloading with the old habits on screen */
  isRefreshing: boolean;
  /** First load of the habits in flight */
  isLoading: boolean;
  /** The habits never loaded: show the failure with Retry, not the empty state */
  loadError: Error | null;
  /** Request id the server gave the failed load, to quote to support; none when it sent none */
  loadErrorId: string | undefined;
  retry: () => void;
  onToggle: (habitId: number) => void;
  onSelect: (habitId: number) => void;
};
