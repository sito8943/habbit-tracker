import { useMemo } from "react";
import { useTranslation } from "react-i18next";
import { createHabitStyle } from "@/features/habits/hooks";
import { useHabitsContext } from "@/features/habits/providers/Habits";
import { useWeekStart } from "@/features/settings/providers/WeekStart";
import { isLogged, isQuitHabit, parseDate, today } from "@/features/habits/utils/habits";
import { createSchedules } from "@/features/habits/utils/schedule";
import { DATE_FORMAT, WEEKDAY_FORMAT } from "./constants";
import type { UseDayPanelResult } from "./types";
import { getDaySummary } from "./utils";

/** The selected day: its habits, which ones got done, and the toggle to log them */
export const useDayPanel = (): UseDayPanelResult => {
  const { t, i18n } = useTranslation("calendar");
  const { t: tHabits } = useTranslation("habits");
  const language = i18n.resolvedLanguage;
  const {
    habits,
    logs,
    selectedDate,
    toggleLog,
    error,
    isLoading,
    loadError,
    loadErrorId,
    retry,
    isSyncing,
  } = useHabitsContext();

  const { weekStart } = useWeekStart();

  // Like Today: the habits open that day (due, or a flexible one with its quota still open)
  const { items, done, total } = useMemo(() => {
    const schedules = createSchedules(habits ?? [], logs ?? [], weekStart);
    // The same count as the calendar cell: only what is due counts
    const due = schedules.filter((schedule) => schedule.isDue(selectedDate));
    const habitItems = (habits ?? [])
      .filter((_, index) => schedules[index].isOpen(selectedDate))
      .map((habit) => ({
        id: habit.id,
        name: habit.name,
        icon: habit.icon,
        logged: isLogged(logs ?? [], habit.id, selectedDate),
        isQuit: isQuitHabit(habit),
        checkLabel: tHabits(isQuitHabit(habit) ? "list.markRelapse" : "list.markDone", {
          name: habit.name,
        }),
        style: createHabitStyle(habit.color),
      }));
    return {
      items: habitItems,
      done: due.filter((schedule) => schedule.isDone(selectedDate)).length,
      total: due.length,
    };
  }, [habits, logs, selectedDate, tHabits, weekStart]);

  const date = parseDate(selectedDate);
  return {
    weekday: date.toLocaleDateString(language, WEEKDAY_FORMAT),
    dateLabel: date.toLocaleDateString(language, DATE_FORMAT),
    done,
    total,
    summary: getDaySummary(done, total, t),
    habits: items,
    isPast: selectedDate < today(),
    error,
    isLoading,
    loadError,
    loadErrorId,
    retry,
    isSyncing,
    onToggle: toggleLog,
  };
};
