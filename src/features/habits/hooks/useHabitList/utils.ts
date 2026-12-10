import type { TFunction } from "i18next";
import type { CSSProperties } from "react";
import type { Habit, LogEntry } from "../../models";
import { isLogged } from "../../utils/habits";
import { getHabitStreak } from "../../utils/schedule";
import type { HabitListItemViewModel } from "./types";

/** Habit color as a CSS variable, so styles.css decides where it goes */
export const createHabitStyle = (habitColor: string): CSSProperties =>
  ({ "--habit-color": habitColor }) as CSSProperties;

export const getStreakLabel = (streak: number, t: TFunction<"habits">): string =>
  streak > 0 ? t("streak", { count: streak }) : t("list.noStreak");

export const mapHabitToListItem = (
  habit: Habit,
  logs: LogEntry[],
  selectedDate: string,
  selectedHabitId: number | null,
  t: TFunction<"habits">
): HabitListItemViewModel => {
  const streak = getHabitStreak(habit, logs);
  return {
    id: habit.id,
    name: habit.name,
    time: habit.time,
    streak,
    streakLabel: getStreakLabel(streak, t),
    logged: isLogged(logs, habit.id, selectedDate),
    selected: habit.id === selectedHabitId,
    checkLabel: t("list.markDone", { name: habit.name }),
    style: createHabitStyle(habit.color),
  };
};
