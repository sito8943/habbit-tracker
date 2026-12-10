import { describe, expect, it } from "vitest";
import type { Habit } from "@/features/habits/models";
import { DEFAULT_WEEKDAYS_MASK } from "./constants";
import {
  buildHabitFields,
  getFrequencyValue,
  getInitialValues,
  parseWholeNumber,
  toggleWeekday,
} from "./utils";

const habit = (extra: Partial<Habit> = {}): Habit => ({
  id: 1,
  clientId: "c-1",
  name: "Read",
  color: "#2ecc71",
  kind: "build",
  frequency: "daily",
  frequencyValue: 0,
  startDate: "2026-01-01",
  createdAt: "2026-01-01T00:00:00.000000Z",
  updatedAt: "2026-01-01T00:00:00.000000Z",
  ...extra,
});

describe("getInitialValues", () => {
  it("starts a new habit as a red, every day habit", () => {
    expect(getInitialValues()).toMatchObject({
      name: "",
      color: "#e74c3c",
      frequency: "daily",
      weekdays: DEFAULT_WEEKDAYS_MASK,
      counts: { interval: "2", week: "3", month: "10" },
      time: "",
      goal: "",
    });
  });

  it("prefills from the habit", () => {
    const values = getInitialValues(
      habit({ frequency: "week", frequencyValue: 4, time: "07:30", goal: 50 })
    );

    expect(values).toMatchObject({
      name: "Read",
      color: "#2ecc71",
      frequency: "week",
      counts: { interval: "2", week: "4", month: "10" },
      time: "07:30",
      goal: "50",
    });
  });

  it("prefills the weekday mask and keeps counts in range", () => {
    expect(
      getInitialValues(habit({ frequency: "weekdays", frequencyValue: 0b1000001 }))
    ).toMatchObject({ weekdays: 0b1000001 });
    expect(
      getInitialValues(habit({ frequency: "interval", frequencyValue: 1 })).counts.interval
    ).toBe("2");
  });
});

describe("toggleWeekday", () => {
  it("flips the bit of the day, Monday = 0", () => {
    expect(toggleWeekday(0, 0)).toBe(1);
    expect(toggleWeekday(0, 6)).toBe(64);
    expect(toggleWeekday(DEFAULT_WEEKDAYS_MASK, 4)).toBe(0b0001111);
  });
});

describe("parseWholeNumber", () => {
  it.each([
    ["3", 1, 7, 3],
    ["0", 1, 7, null],
    ["8", 1, 7, null],
    ["2.5", 1, 7, null],
    ["", 1, 7, null],
    ["-1", 1, 7, null],
  ])("parses %j in %i..%i as %j", (text, min, max, expected) => {
    expect(parseWholeNumber(text, min, max)).toBe(expected);
  });
});

describe("getFrequencyValue", () => {
  const values = getInitialValues();

  it("maps each frequency to its frequencyValue", () => {
    expect(getFrequencyValue({ ...values, frequency: "daily" })).toBe(1);
    expect(getFrequencyValue({ ...values, frequency: "weekdays" })).toBe(31);
    expect(getFrequencyValue({ ...values, frequency: "interval" })).toBe(2);
    expect(getFrequencyValue({ ...values, frequency: "week" })).toBe(3);
    expect(getFrequencyValue({ ...values, frequency: "month" })).toBe(10);
  });

  it("is null for no weekday or a number out of range", () => {
    expect(getFrequencyValue({ ...values, frequency: "weekdays", weekdays: 0 })).toBeNull();
    expect(
      getFrequencyValue({
        ...values,
        frequency: "interval",
        counts: { ...values.counts, interval: "1" },
      })
    ).toBeNull();
    expect(
      getFrequencyValue({ ...values, frequency: "week", counts: { ...values.counts, week: "8" } })
    ).toBeNull();
    expect(
      getFrequencyValue({
        ...values,
        frequency: "month",
        counts: { ...values.counts, month: "32" },
      })
    ).toBeNull();
  });
});

describe("buildHabitFields", () => {
  const values = { ...getInitialValues(), name: "  Read  " };

  it("trims the name and leaves empty time and goal out", () => {
    expect(buildHabitFields(values)).toEqual({
      name: "Read",
      color: "#e74c3c",
      kind: "build",
      frequency: "daily",
      frequencyValue: 1,
      time: undefined,
      goal: undefined,
      endDate: undefined,
      categoryId: undefined,
    });
  });

  it("forces quit habits to daily with a value of 1", () => {
    const quit = {
      ...values,
      kind: "quit" as const,
      frequency: "weekdays" as const,
      weekdays: 0,
    };
    expect(buildHabitFields(quit)).toMatchObject({
      kind: "quit",
      frequency: "daily",
      frequencyValue: 1,
    });
  });

  it("keeps a valid end date and rejects one before the start", () => {
    const min = values.minEndDate;
    expect(buildHabitFields({ ...values, endDate: min })).toMatchObject({ endDate: min });
    expect(
      buildHabitFields({ ...values, minEndDate: "2026-05-02", endDate: "2026-05-01" })
    ).toBeNull();
  });

  it("encodes weekdays_min as mask + times x 128, times within the chosen days", () => {
    const v = { ...values, frequency: "weekdays_min" as const, weekdays: 0b0010101 };
    expect(
      buildHabitFields({ ...v, counts: { ...v.counts, weekdays_min: "2" } })?.frequencyValue
    ).toBe(21 + 256);
    expect(buildHabitFields({ ...v, counts: { ...v.counts, weekdays_min: "4" } })).toBeNull();
  });

  it("prefills weekdays_min days, times and end date from the habit", () => {
    expect(
      getInitialValues(
        habit({ frequency: "weekdays_min", frequencyValue: 21 + 256, endDate: "2026-06-01" })
      )
    ).toMatchObject({
      weekdays: 21,
      counts: { weekdays_min: "2" },
      endDate: "2026-06-01",
      minEndDate: "2026-01-01",
    });
  });

  it("keeps time and goal when set", () => {
    expect(buildHabitFields({ ...values, time: "06:15", goal: "100" })).toMatchObject({
      time: "06:15",
      goal: 100,
    });
  });

  it("is null for a blank name or an invalid goal", () => {
    expect(buildHabitFields({ ...values, name: "   " })).toBeNull();
    expect(buildHabitFields({ ...values, goal: "0" })).toBeNull();
    expect(buildHabitFields({ ...values, goal: "1.5" })).toBeNull();
  });
});
