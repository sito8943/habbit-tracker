import { describe, expect, it } from "vitest";
import i18n from "@/i18n";
import type { CategoryChipData } from "@/features/categories/models";
import {
  DEFAULT_HABIT_LIST_OPTIONS,
  FrequencyKind,
  HabitSort,
  HabitView,
  StatusFilter,
} from "./constants";
import type { HabitListOptions, HabitListRowFields } from "./types";
import {
  applyHabitListOptions,
  countActiveFilters,
  groupByCategory,
  isDefaultHabitListOptions,
  keepKnownCategories,
  normalizeHabitListOptions,
  sortByTime,
  toggleValue,
  getStreakLabel,
} from "./utils";

const t = i18n.getFixedT("en", "habits");
const tEs = i18n.getFixedT("es", "habits");

describe("getStreakLabel", () => {
  it("names what the streak counts", () => {
    expect(getStreakLabel(3, "days", t)).toBe("3-day streak");
    expect(getStreakLabel(3, "weeks", t)).toBe("3-week streak");
    expect(getStreakLabel(5, "times", t)).toBe("5-time streak");
    expect(getStreakLabel(4, "months", t)).toBe("4-month streak");
    expect(getStreakLabel(1, "weeks", tEs)).toBe("Racha de 1 semana");
    expect(getStreakLabel(2, "months", tEs)).toBe("Racha de 2 meses");
  });

  it("says there is no streak at 0", () => {
    expect(getStreakLabel(0, "weeks", t)).toBe("No streak yet");
  });
});

const chip = (id: number, name: string): CategoryChipData => ({ id, name, color: "#000000" });
const health = chip(1, "Health");
const mind = chip(2, "Mind");

type Row = HabitListRowFields & { id: number };

const row = (id: number, name: string, extra: Partial<Row> = {}): Row => ({
  id,
  name,
  done: false,
  frequency: FrequencyKind.Daily,
  ...extra,
});

const options = (extra: Partial<HabitListOptions> = {}): HabitListOptions => ({
  ...DEFAULT_HABIT_LIST_OPTIONS,
  ...extra,
});

const ids = (rows: readonly { id: number }[]) => rows.map((item) => item.id);

describe("applyHabitListOptions sort", () => {
  const rows = [
    row(1, "banana", { done: true, frequency: FrequencyKind.PerWeek }),
    row(2, "Apple", { frequency: FrequencyKind.Daily }),
    row(3, "cherry", { done: true, frequency: FrequencyKind.Daily }),
    row(4, "apple", { frequency: FrequencyKind.PerWeek }),
  ];

  it("keeps the incoming order by default", () => {
    expect(ids(applyHabitListOptions(rows, options()))).toEqual([1, 2, 3, 4]);
  });

  it("sorts by name ignoring case, ties keep the incoming order", () => {
    expect(ids(applyHabitListOptions(rows, options({ sort: HabitSort.Name })))).toEqual([
      2, 4, 1, 3,
    ]);
  });

  it("puts pending first, ties keep the incoming order", () => {
    expect(ids(applyHabitListOptions(rows, options({ sort: HabitSort.Status })))).toEqual([
      2, 4, 1, 3,
    ]);
  });

  it("sorts by frequency family in mobile order, ties keep the incoming order", () => {
    const mixed = [
      row(1, "a", { frequency: FrequencyKind.PerMonth }),
      row(2, "b", { frequency: FrequencyKind.EveryNDays }),
      row(3, "c", { frequency: FrequencyKind.Daily }),
      row(4, "d", { frequency: FrequencyKind.MinOfDays }),
      row(5, "e", { frequency: FrequencyKind.Weekdays }),
      row(6, "f", { frequency: FrequencyKind.PerWeek }),
      row(7, "g", { frequency: FrequencyKind.Daily }),
    ];
    expect(ids(applyHabitListOptions(mixed, options({ sort: HabitSort.Frequency })))).toEqual([
      3, 7, 5, 4, 2, 6, 1,
    ]);
  });

  it("does not change the rows it receives", () => {
    const copy = [...rows];
    applyHabitListOptions(rows, options({ sort: HabitSort.Name }));
    expect(rows).toEqual(copy);
  });
});

describe("applyHabitListOptions filters", () => {
  const rows = [
    row(1, "a", { done: true, frequency: FrequencyKind.Daily, category: health }),
    row(2, "b", { done: false, frequency: FrequencyKind.PerWeek, category: mind }),
    row(3, "c", { done: false, frequency: FrequencyKind.Daily }),
    row(4, "d", { done: true, frequency: FrequencyKind.PerMonth, category: health }),
  ];

  it("filters by status", () => {
    expect(ids(applyHabitListOptions(rows, options({ status: StatusFilter.All })))).toEqual([
      1, 2, 3, 4,
    ]);
    expect(ids(applyHabitListOptions(rows, options({ status: StatusFilter.Pending })))).toEqual([
      2, 3,
    ]);
    expect(ids(applyHabitListOptions(rows, options({ status: StatusFilter.Done })))).toEqual([
      1, 4,
    ]);
  });

  it("filters by any of the chosen frequencies", () => {
    const filtered = applyHabitListOptions(
      rows,
      options({ frequencies: [FrequencyKind.PerWeek, FrequencyKind.PerMonth] })
    );
    expect(ids(filtered)).toEqual([2, 4]);
  });

  it("filters by any of the chosen categories, null being no category", () => {
    expect(ids(applyHabitListOptions(rows, options({ categories: [1] })))).toEqual([1, 4]);
    expect(ids(applyHabitListOptions(rows, options({ categories: [null] })))).toEqual([3]);
    expect(ids(applyHabitListOptions(rows, options({ categories: [2, null] })))).toEqual([2, 3]);
  });

  it("combines the filters, then sorts what is left", () => {
    const filtered = applyHabitListOptions(
      rows,
      options({
        status: StatusFilter.Done,
        categories: [1],
        sort: HabitSort.Name,
      })
    );
    expect(ids(filtered)).toEqual([1, 4]);
    expect(
      ids(applyHabitListOptions(rows, options({ status: StatusFilter.Pending, categories: [1] })))
    ).toEqual([]);
  });
});

describe("sortByTime", () => {
  it("puts timed habits first, earliest first, the rest in their order", () => {
    const rows = [
      { id: 1 },
      { id: 2, time: "18:00" },
      { id: 3 },
      { id: 4, time: "07:30" },
      { id: 5, time: "18:00" },
    ];
    expect(ids(sortByTime(rows))).toEqual([4, 2, 5, 1, 3]);
  });
});

describe("groupByCategory", () => {
  it("follows the category order with no category last, dropping empty groups", () => {
    const rows = [
      row(1, "a"),
      row(2, "b", { category: mind }),
      row(3, "c", { category: health }),
      row(4, "d", { category: mind }),
    ];
    const groups = groupByCategory(rows, [health, mind, chip(3, "Empty")]);
    expect(groups.map((group) => group.category?.name ?? null)).toEqual(["Health", "Mind", null]);
    expect(groups.map((group) => ids(group.rows))).toEqual([[3], [2, 4], [1]]);
  });

  it("counts a row of an unknown category as no category", () => {
    const groups = groupByCategory([row(1, "a", { category: chip(9, "Gone") })], [health]);
    expect(groups).toHaveLength(1);
    expect(groups[0].category).toBeNull();
  });
});

describe("options helpers", () => {
  it("counts the filters on, not the sort or the grouping", () => {
    expect(countActiveFilters(options())).toBe(0);
    expect(countActiveFilters(options({ sort: HabitSort.Name, groupByCategory: false }))).toBe(0);
    expect(
      countActiveFilters(
        options({
          status: StatusFilter.Done,
          frequencies: [FrequencyKind.Daily, FrequencyKind.PerWeek],
          categories: [null],
        })
      )
    ).toBe(3);
  });

  it("is default only with the default sort, no filters and grouping on", () => {
    expect(isDefaultHabitListOptions(options())).toBe(true);
    expect(isDefaultHabitListOptions(options({ sort: HabitSort.Name }))).toBe(false);
    expect(isDefaultHabitListOptions(options({ groupByCategory: false }))).toBe(false);
    expect(isDefaultHabitListOptions(options({ categories: [1] }))).toBe(false);
  });

  it("toggles a value in and out", () => {
    expect(toggleValue([1, 2], 3)).toEqual([1, 2, 3]);
    expect(toggleValue([1, 2], 1)).toEqual([2]);
    expect(toggleValue<number | null>([], null)).toEqual([null]);
  });

  it("drops remembered categories that are no longer offered", () => {
    const current = options({ categories: [1, 7, null] });
    expect(keepKnownCategories(current, new Set([1, null])).categories).toEqual([1, null]);
    expect(keepKnownCategories(current, new Set([1, 7, null]))).toBe(current);
    expect(keepKnownCategories(current, new Set()).categories).toEqual([]);
  });
});

describe("normalizeHabitListOptions", () => {
  it("falls back to the defaults for anything that is not an object", () => {
    for (const raw of [null, undefined, "x", 3, []]) {
      expect(normalizeHabitListOptions(raw)).toEqual(DEFAULT_HABIT_LIST_OPTIONS);
    }
  });

  it("keeps valid stored options", () => {
    const stored = options({
      sort: HabitSort.Status,
      status: StatusFilter.Pending,
      frequencies: [FrequencyKind.Daily, FrequencyKind.PerMonth],
      categories: [3, null],
      groupByCategory: false,
    });
    expect(normalizeHabitListOptions(JSON.parse(JSON.stringify(stored)))).toEqual(stored);
  });

  it("ignores unknown or malformed fields one by one", () => {
    expect(
      normalizeHabitListOptions({
        sort: "Oldest",
        status: StatusFilter.Done,
        frequencies: [FrequencyKind.Weekdays, "Yearly", 4],
        categories: [1, "2", 1.5, null, 1],
        groupByCategory: "yes",
      })
    ).toEqual({
      sort: HabitSort.Default,
      status: StatusFilter.Done,
      frequencies: [FrequencyKind.Weekdays],
      categories: [1, null],
      groupByCategory: true,
      view: HabitView.List,
    });
  });

  it("reads the stored view, and falls back to the list for old or unknown values", () => {
    expect(normalizeHabitListOptions({ view: "grid" }).view).toBe(HabitView.Grid);
    expect(normalizeHabitListOptions({ view: "table" }).view).toBe(HabitView.List);
    expect(normalizeHabitListOptions({ sort: "Name", groupByCategory: false }).view).toBe(
      HabitView.List
    );
  });

  it("does not count the view as a change from the defaults", () => {
    expect(isDefaultHabitListOptions(options({ view: HabitView.Grid }))).toBe(true);
  });
});
