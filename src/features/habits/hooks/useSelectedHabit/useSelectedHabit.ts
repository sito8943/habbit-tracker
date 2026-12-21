import { useCallback, useMemo } from "react";
import { useTranslation } from "react-i18next";
import { useWeekStart } from "@/features/settings/providers/WeekStart";
import { useHabitsContext } from "@/features/habits/providers/Habits";
import { getFrequencyLabel } from "@/features/habits/utils/frequency";
import { getLoggedDays, isLogged, isQuitHabit, today } from "@/features/habits/utils/habits";
import { createHabitSchedule } from "@/features/habits/utils/schedule";
import { createHabitStyle } from "@/features/habits/hooks/useHabitList";
import type { SelectedHabitViewModel, UseSelectedHabitResult } from "./types";
import { getActionText } from "./utils";

/** The habit shown in the side card of Today, with its streaks and main action */
export const useSelectedHabit = (): UseSelectedHabitResult => {
  const { t } = useTranslation("habits");
  const { weekStart } = useWeekStart();
  const {
    habits,
    logs,
    selectedDate,
    selectedHabitId,
    toggleLog,
    deleteHabit,
    isSyncing,
    isDeletingHabit,
  } = useHabitsContext();

  const habit = useMemo<SelectedHabitViewModel | null>(() => {
    const found = habits?.find((candidate) => candidate.id === selectedHabitId);
    if (!found) return null;
    const {
      current: streak,
      best: bestStreak,
      unit,
    } = createHabitSchedule(found, getLoggedDays(logs ?? [], found.id), weekStart).streak();
    const logged = isLogged(logs ?? [], found.id, selectedDate);
    const isQuit = isQuitHabit(found);
    const action = getActionText({ logged, isToday: selectedDate === today(), isQuit }, t);
    return {
      id: found.id,
      name: found.name,
      icon: found.icon,
      frequencyLabel: getFrequencyLabel(found, t),
      streak,
      bestStreak,
      streakUnit: t(`units.${unit}`, { count: streak }),
      logged,
      isQuit,
      actionLabel: action,
      style: createHabitStyle(found.color),
    };
  }, [habits, logs, selectedDate, selectedHabitId, weekStart, t]);

  const onToggle = useCallback(() => {
    if (selectedHabitId !== null) toggleLog(selectedHabitId);
  }, [selectedHabitId, toggleLog]);

  const onDelete = useCallback(() => {
    if (selectedHabitId !== null) deleteHabit(selectedHabitId);
  }, [deleteHabit, selectedHabitId]);

  return { habit, isSyncing, isDeletingHabit, onToggle, onDelete };
};
