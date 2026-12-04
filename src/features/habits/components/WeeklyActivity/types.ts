import type { WeekdayBar } from "../../hooks";

export type WeeklyActivityProps = {
  bars: WeekdayBar[];
  /** Weeks the counts cover */
  weeks: number;
};
