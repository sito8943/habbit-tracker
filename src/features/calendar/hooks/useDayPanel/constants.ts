export const WEEKDAY_FORMAT: Intl.DateTimeFormatOptions = { weekday: "long" };

export const DATE_FORMAT: Intl.DateTimeFormatOptions = { day: "numeric", month: "long" };

export const DAY_PANEL_SUMMARY = {
  noHabits: "No habits on this day",
  allDone: "Every habit done",
  noneDone: "Nothing logged",
  someDone: "Habits done",
} as const;
