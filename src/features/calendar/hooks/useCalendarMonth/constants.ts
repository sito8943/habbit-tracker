export const DAY_LABEL_FORMAT: Intl.DateTimeFormatOptions = {
  weekday: "long",
  day: "numeric",
  month: "long",
};

export const CALENDAR_DAY_TEXT = {
  progress: (done: number, total: number) => `${done} of ${total} done`,
  upcoming: "upcoming",
} as const;
