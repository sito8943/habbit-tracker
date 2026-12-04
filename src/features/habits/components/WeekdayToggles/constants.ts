/** Monday first: the position is the bit of the weekday bitmask */
export const WEEKDAY_TOGGLES = [
  { short: "Mo", name: "Monday" },
  { short: "Tu", name: "Tuesday" },
  { short: "We", name: "Wednesday" },
  { short: "Th", name: "Thursday" },
  { short: "Fr", name: "Friday" },
  { short: "Sa", name: "Saturday" },
  { short: "Su", name: "Sunday" },
] as const;

export const WEEKDAY_TOGGLES_TEXT = {
  ariaLabel: "Days of the week",
  required: "Pick at least one day.",
} as const;
