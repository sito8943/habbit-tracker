import type { WeekdayBar } from "@/features/habits/hooks";

export type WeeklyActivityProps = {
  bars: WeekdayBar[];
  /** Weeks the counts cover */
  weeks: number;
};
