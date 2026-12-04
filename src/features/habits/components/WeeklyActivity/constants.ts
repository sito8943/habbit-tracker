export const WEEKLY_ACTIVITY_TEXT = {
  title: (weeks: number) => `Weekly activity · ${weeks} weeks`,
  barLabel: (count: number, weekday: string) =>
    `${weekday}: ${count} ${count === 1 ? "time" : "times"}`,
} as const;
