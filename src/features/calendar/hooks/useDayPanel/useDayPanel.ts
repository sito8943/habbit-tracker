import { useMemo } from "react";
import { createHabitStyle, HABIT_LIST_TEXT } from "../../../habits/hooks";
import { useHabitsContext } from "../../../habits/providers/Habits";
import { getActiveHabits, isLogged, parseDate, today } from "../../../habits/utils/habits";
import { DATE_FORMAT, WEEKDAY_FORMAT } from "./constants";
import type { UseDayPanelResult } from "./types";
import { getDaySummary } from "./utils";

/** The selected day: its habits, which ones got done, and the toggle to log them */
export const useDayPanel = (): UseDayPanelResult => {
  const { habits, logs, selectedDate, toggleLog, error, isSyncing } = useHabitsContext();

  const items = useMemo(
    () =>
      getActiveHabits(habits, selectedDate).map((habit) => ({
        id: habit.id,
        name: habit.name,
        logged: isLogged(logs, habit.id, selectedDate),
        checkLabel: HABIT_LIST_TEXT.markDone(habit.name),
        style: createHabitStyle(habit.color),
      })),
    [habits, logs, selectedDate]
  );

  const date = parseDate(selectedDate);
  const done = items.filter((habit) => habit.logged).length;

  return {
    weekday: date.toLocaleDateString(undefined, WEEKDAY_FORMAT),
    dateLabel: date.toLocaleDateString(undefined, DATE_FORMAT),
    done,
    total: items.length,
    summary: getDaySummary(done, items.length),
    habits: items,
    isPast: selectedDate < today(),
    error,
    isSyncing,
    onToggle: toggleLog,
  };
};
