import type { TFunction } from "i18next";
import type { CSSProperties } from "react";
import type { CategoryChipData } from "@/features/categories/models";
import type { Habit, LogEntry } from "@/features/habits/models";
import type { StreakUnit } from "@/features/habits/models";
import { getLoggedDays, isLogged } from "@/features/habits/utils/habits";
import { createHabitSchedule } from "@/features/habits/utils/schedule";
import type { HabitListItemViewModel } from "./types";

/** Habit color as a CSS variable, so styles.css decides where it goes */
export const createHabitStyle = (habitColor: string): CSSProperties =>
  ({ "--habit-color": habitColor }) as CSSProperties;

/** "3-day streak", "2-week streak"... by what the streak counts */
export const getStreakLabel = (streak: number, unit: StreakUnit, t: TFunction<"habits">): string =>
  streak > 0 ? t("streak", { count: streak, context: unit }) : t("list.noStreak");

export const mapHabitToListItem = (
  habit: Habit,
  logs: LogEntry[],
  selectedDate: string,
  selectedHabitId: number | null,
  t: TFunction<"habits">,
  category?: CategoryChipData
): HabitListItemViewModel => {
  const { current: streak, unit } = createHabitSchedule(
    habit,
    getLoggedDays(logs, habit.id)
  ).streak();
  return {
    id: habit.id,
    name: habit.name,
    time: habit.time,
    category,
    streak,
    streakLabel: getStreakLabel(streak, unit, t),
    logged: isLogged(logs, habit.id, selectedDate),
    selected: habit.id === selectedHabitId,
    checkLabel: t("list.markDone", { name: habit.name }),
    style: createHabitStyle(habit.color),
  };
};
