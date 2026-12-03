import type { CSSProperties } from "react";
import type { Habit, LogEntry } from "../../models";
import { getStreak, isLogged } from "../../utils/habits";
import { HABIT_LIST_TEXT } from "./constants";
import type { HabitListItemViewModel } from "./types";

/** Habit color as a CSS variable, so styles.css decides where it goes */
export const createHabitStyle = (habitColor: string): CSSProperties =>
  ({ "--habit-color": habitColor }) as CSSProperties;

export const getStreakLabel = (streak: number): string =>
  streak > 0 ? HABIT_LIST_TEXT.streak(streak) : HABIT_LIST_TEXT.noStreak;

export const mapHabitToListItem = (
  habit: Habit,
  logs: LogEntry[],
  selectedDate: string,
  selectedHabitId: number | null
): HabitListItemViewModel => {
  const streak = getStreak(logs, habit.id);
  return {
    id: habit.id,
    name: habit.name,
    time: habit.time,
    streak,
    streakLabel: getStreakLabel(streak),
    logged: isLogged(logs, habit.id, selectedDate),
    selected: habit.id === selectedHabitId,
    checkLabel: HABIT_LIST_TEXT.markDone(habit.name),
    style: createHabitStyle(habit.color),
  };
};
