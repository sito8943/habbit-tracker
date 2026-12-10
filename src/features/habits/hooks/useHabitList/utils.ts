import type { TFunction } from "i18next";
import type { CSSProperties } from "react";
import type { CategoryChipData } from "@/features/categories/models";
import type { Habit, LogEntry, StreakUnit, WeekStart } from "@/features/habits/models";
import { getLoggedDays, isLogged, isQuitHabit } from "@/features/habits/utils/habits";
import { createHabitSchedule } from "@/features/habits/utils/schedule";
import type { HabitListItemViewModel } from "./types";

/** Habit color as a CSS variable, so styles.css decides where it goes */
export const createHabitStyle = (habitColor: string): CSSProperties =>
  ({ "--habit-color": habitColor }) as CSSProperties;

/** "3-day streak", "2-week streak"... by what the streak counts */
export const getStreakLabel = (
  streak: number,
  unit: StreakUnit,
  t: TFunction<"habits">,
  isQuit = false
): string => {
  // Quit habits always say how many days are clean, even none (like mobile)
  if (isQuit) return t("streak", { count: streak, context: "clean" });
  return streak > 0 ? t("streak", { count: streak, context: unit }) : t("list.noStreak");
};

export const mapHabitToListItem = (
  habit: Habit,
  logs: LogEntry[],
  selectedDate: string,
  selectedHabitId: number | null,
  t: TFunction<"habits">,
  weekStart: WeekStart,
  category?: CategoryChipData
): HabitListItemViewModel => {
  const { current: streak, unit } = createHabitSchedule(
    habit,
    getLoggedDays(logs, habit.id),
    weekStart
  ).streak();
  const isQuit = isQuitHabit(habit);
  return {
    id: habit.id,
    name: habit.name,
    icon: habit.icon,
    time: habit.time,
    category,
    streak,
    streakLabel: getStreakLabel(streak, unit, t, isQuit),
    isQuit,
    logged: isLogged(logs, habit.id, selectedDate),
    selected: habit.id === selectedHabitId,
    checkLabel: t(isQuit ? "list.markRelapse" : "list.markDone", { name: habit.name }),
    style: createHabitStyle(habit.color),
  };
};
