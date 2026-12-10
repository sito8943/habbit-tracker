export const HabitKind = {
  Build: "build",
  Quit: "quit",
} as const;

export type HabitKind = (typeof HabitKind)[keyof typeof HabitKind];

export const HabitFrequency = {
  Daily: "daily",
  Weekdays: "weekdays",
  Interval: "interval",
  Week: "week",
  Month: "month",
  /** "At least N of these weekdays each week" */
  WeekdaysMin: "weekdays_min",
} as const;

export type HabitFrequency = (typeof HabitFrequency)[keyof typeof HabitFrequency];

export const HABIT_KINDS = Object.values(HabitKind);
export const HABIT_FREQUENCIES = Object.values(HabitFrequency);

/** Defaults for habits created from the new habit dialog */
export const DEFAULT_HABIT_KIND = HabitKind.Build;
export const DEFAULT_HABIT_FREQUENCY = HabitFrequency.Daily;
export const DEFAULT_HABIT_FREQUENCY_VALUE = 0;
