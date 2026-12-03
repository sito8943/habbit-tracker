/** Short weekday names, Monday first (the weekday bitmask uses Monday = bit 0) */
export const WEEKDAY_SHORT_NAMES = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"] as const;

export const FREQUENCY_TEXT = {
  daily: "Every day",
  weekdaysNone: "No days chosen",
  interval: (days: number) => (days <= 1 ? "Every day" : `Every ${days} days`),
  week: (times: number) => (times === 1 ? "Once a week" : `${times} times a week`),
  month: (times: number) => (times === 1 ? "Once a month" : `${times} times a month`),
} as const;
