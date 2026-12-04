import { HabitFrequency } from "../../models";
import type { CountedFrequency } from "../../hooks";

export const HABIT_FREQUENCY_FIELD_TEXT = {
  legend: "Frequency",
} as const;

export const FREQUENCY_OPTIONS = [
  { value: HabitFrequency.Daily, label: "Every day" },
  { value: HabitFrequency.Weekdays, label: "Some weekdays" },
  { value: HabitFrequency.Interval, label: "Every few days" },
  { value: HabitFrequency.Week, label: "Times per week" },
  { value: HabitFrequency.Month, label: "Times per month" },
] as const;

export const COUNT_FIELD_TEXT: Record<CountedFrequency, { label: string; hint: string }> = {
  [HabitFrequency.Interval]: { label: "Repeat every N days", hint: "From 2 to 365 days." },
  [HabitFrequency.Week]: { label: "Times per week", hint: "From 1 to 7." },
  [HabitFrequency.Month]: { label: "Times per month", hint: "From 1 to 31." },
};
