/** Weekdays, Monday first (the weekday bitmask uses Monday = bit 0); the keys of `weekdays.*` */
export const WEEKDAYS = ["mon", "tue", "wed", "thu", "fri", "sat", "sun"] as const;

export type Weekday = (typeof WEEKDAYS)[number];

/** Colours a habit can have, in the order of the dialog's swatches; `key` names it in `colors.names` */
export const HABIT_COLORS = [
  { value: "#e74c3c", key: "red" },
  { value: "#3498db", key: "blue" },
  { value: "#2ecc71", key: "green" },
  { value: "#f39c12", key: "orange" },
  { value: "#9b59b6", key: "purple" },
  { value: "#1abc9c", key: "teal" },
] as const;

export const DEFAULT_HABIT_COLOR: string = HABIT_COLORS[0].value;
