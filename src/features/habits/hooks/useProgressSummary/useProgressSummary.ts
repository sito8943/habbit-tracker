import { useCallback, useMemo, useState } from "react";
import { useHabitsContext } from "../../providers/Habits";
import {
  addDays,
  getActiveHabits,
  getCompletion,
  getPerfectDaysStreak,
  isLogged,
  today,
} from "../../utils/habits";
import { HEATMAP_MAX_DAYS, HEATMAP_ROWS } from "./constants";
import type { HeatCell, UseProgressSummaryResult } from "./types";
import { getHeatLevel } from "./utils";

/**
 * Progress of the selected day, the perfect-days streak and the last `columns * 4` days
 * (capped at 371), oldest first, ending today
 */
export const useProgressSummary = (columns: number): UseProgressSummaryResult => {
  const { habits, logs, selectedDate } = useHabitsContext();
  const [expanded, setExpanded] = useState(true);

  const toggleExpanded = useCallback(() => {
    setExpanded((current) => !current);
  }, []);

  const active = useMemo(() => getActiveHabits(habits, selectedDate), [habits, selectedDate]);
  const doneCount = active.filter((habit) => isLogged(logs, habit.id, selectedDate)).length;
  const total = active.length;

  const streak = useMemo(() => getPerfectDaysStreak(habits, logs), [habits, logs]);

  const heat = useMemo<HeatCell[]>(() => {
    if (!expanded) return [];
    const todayDate = today();
    const days = Math.min(columns * HEATMAP_ROWS, HEATMAP_MAX_DAYS);
    const firstDay = addDays(todayDate, -(days - 1));
    return Array.from({ length: days }, (_, index) => {
      const date = addDays(firstDay, index);
      const isFuture = date > todayDate;
      return {
        date,
        level: isFuture ? 0 : getHeatLevel(getCompletion(habits, logs, date)),
        isToday: date === todayDate,
        isFuture,
      };
    });
  }, [expanded, columns, habits, logs]);

  return {
    doneCount,
    total,
    percent: total === 0 ? 0 : Math.round((doneCount / total) * 100),
    streak,
    expanded,
    toggleExpanded,
    heat,
  };
};
