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
/** Like mobile: "daily" is stored with a value of 1 */
export const DEFAULT_HABIT_FREQUENCY_VALUE = 1;

/** What a streak counts */
export const StreakUnit = {
  Days: "days",
  Times: "times",
  Weeks: "weeks",
  Months: "months",
} as const;

export type StreakUnit = (typeof StreakUnit)[keyof typeof StreakUnit];

/** First day of the week for N-per-week habits */
export const WeekStart = {
  Sunday: "sunday",
  Monday: "monday",
} as const;

export type WeekStart = (typeof WeekStart)[keyof typeof WeekStart];

/** Mobile default; a user setting comes later */
export const DEFAULT_WEEK_START: WeekStart = WeekStart.Sunday;
