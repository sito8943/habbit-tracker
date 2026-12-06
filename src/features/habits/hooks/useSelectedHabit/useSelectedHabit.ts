import { useCallback, useMemo } from "react";
import { useTranslation } from "react-i18next";
import { useHabitsContext } from "../../providers/Habits";
import { getFrequencyLabel } from "../../utils/frequency";
import { getBestStreak, getStreak, isLogged, today } from "../../utils/habits";
import { createHabitStyle } from "../useHabitList";
import type { SelectedHabitViewModel, UseSelectedHabitResult } from "./types";
import { getActionText } from "./utils";

/** The habit shown in the side card of Today, with its streaks and main action */
export const useSelectedHabit = (): UseSelectedHabitResult => {
  const { t } = useTranslation("habits");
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
    const found = habits.find((candidate) => candidate.id === selectedHabitId);
    if (!found) return null;
    const streak = getStreak(logs, found.id);
    const bestStreak = getBestStreak(logs, found.id);
    const logged = isLogged(logs, found.id, selectedDate);
    const action = getActionText({ logged, isToday: selectedDate === today() }, t);
    return {
      id: found.id,
      name: found.name,
      frequencyLabel: getFrequencyLabel(found, t),
      streak,
      bestStreak,
      logged,
      actionLabel: action,
      style: createHabitStyle(found.color),
    };
  }, [habits, logs, selectedDate, selectedHabitId, t]);

  const onToggle = useCallback(() => {
    if (selectedHabitId !== null) toggleLog(selectedHabitId);
  }, [selectedHabitId, toggleLog]);

  const onDelete = useCallback(() => {
    if (selectedHabitId !== null) deleteHabit(selectedHabitId);
  }, [deleteHabit, selectedHabitId]);

  return { habit, isSyncing, isDeletingHabit, onToggle, onDelete };
};
