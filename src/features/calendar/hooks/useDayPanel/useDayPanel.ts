import { useMemo } from "react";
import { useTranslation } from "react-i18next";
import { createHabitStyle } from "@/features/habits/hooks";
import { useHabitsContext } from "@/features/habits/providers/Habits";
import {
  getActiveHabits,
  isLogged,
  isQuitHabit,
  parseDate,
  today,
} from "@/features/habits/utils/habits";
import { DATE_FORMAT, WEEKDAY_FORMAT } from "./constants";
import type { UseDayPanelResult } from "./types";
import { getDaySummary } from "./utils";

/** The selected day: its habits, which ones got done, and the toggle to log them */
export const useDayPanel = (): UseDayPanelResult => {
  const { t, i18n } = useTranslation("calendar");
  const { t: tHabits } = useTranslation("habits");
  const language = i18n.resolvedLanguage;
  const { habits, logs, selectedDate, toggleLog, error, isSyncing } = useHabitsContext();

  const items = useMemo(
    () =>
      getActiveHabits(habits, selectedDate).map((habit) => ({
        id: habit.id,
        name: habit.name,
        icon: habit.icon,
        logged: isLogged(logs, habit.id, selectedDate),
        isQuit: isQuitHabit(habit),
        checkLabel: tHabits(isQuitHabit(habit) ? "list.markRelapse" : "list.markDone", {
          name: habit.name,
        }),
        style: createHabitStyle(habit.color),
      })),
    [habits, logs, selectedDate, tHabits]
  );

  const date = parseDate(selectedDate);
  // A quit habit counts as done on a clean day: its log is a relapse
  const done = items.filter((habit) => habit.isQuit !== habit.logged).length;

  return {
    weekday: date.toLocaleDateString(language, WEEKDAY_FORMAT),
    dateLabel: date.toLocaleDateString(language, DATE_FORMAT),
    done,
    total: items.length,
    summary: getDaySummary(done, items.length, t),
    habits: items,
    isPast: selectedDate < today(),
    error,
    isSyncing,
    onToggle: toggleLog,
  };
};
