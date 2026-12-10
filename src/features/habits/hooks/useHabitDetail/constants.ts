import type { HeatLevel } from "@/features/habits/hooks/useProgressSummary";

/** Weeks shown in the habit heatmap (about 6 months) */
export const HABIT_HEAT_WEEKS = 26;

/** Weeks counted in the weekly activity bars */
export const WEEKLY_ACTIVITY_WEEKS = 12;

/** A single habit is either done or not on a day: done days use the darkest heat token */
export const LOGGED_HEAT_LEVEL: HeatLevel = 4;

/** Joins the frequency and the time in the subtitle */
export const HABIT_SUBTITLE_SEPARATOR = " · ";
