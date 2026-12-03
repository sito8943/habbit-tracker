export const GREETING = {
  morning: "Good morning",
  afternoon: "Good afternoon",
  evening: "Good evening",
} as const;

/** Hours (local) where the afternoon and the evening start */
export const AFTERNOON_HOUR = 12;
export const EVENING_HOUR = 18;

export const DATE_LABEL_FORMAT: Intl.DateTimeFormatOptions = {
  weekday: "long",
  day: "numeric",
  month: "long",
};
