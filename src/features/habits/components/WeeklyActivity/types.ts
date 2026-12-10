import type { WeekdayBar } from "@/features/habits/hooks";

export type WeeklyActivityProps = {
  bars: WeekdayBar[];
  /** Weeks the counts cover */
  weeks: number;
  /** Quit habit: the bars count relapses, so they use the error color */
  isRelapse?: boolean;
};
