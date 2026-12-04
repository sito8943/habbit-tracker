/** Short weekday names, Monday first (the weekday bitmask uses Monday = bit 0) */
export const WEEKDAY_SHORT_NAMES = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"] as const;

export const FREQUENCY_TEXT = {
  daily: "Every day",
  weekdaysNone: "No days chosen",
  interval: (days: number) => (days <= 1 ? "Every day" : `Every ${days} days`),
  week: (times: number) => (times === 1 ? "Once a week" : `${times} times a week`),
  month: (times: number) => (times === 1 ? "Once a month" : `${times} times a month`),
} as const;

/** Colours a habit can have, in the order of the dialog's swatches */
export const HABIT_COLORS = [
  { value: "#e74c3c", name: "Red" },
  { value: "#3498db", name: "Blue" },
  { value: "#2ecc71", name: "Green" },
  { value: "#f39c12", name: "Orange" },
  { value: "#9b59b6", name: "Purple" },
  { value: "#1abc9c", name: "Teal" },
] as const;

export const DEFAULT_HABIT_COLOR: string = HABIT_COLORS[1].value;
