import { useCallback, useMemo, useState } from "react";
import { useHabitsContext } from "../../providers/Habits";
import {
  addDays,
  getActiveHabits,
  getCompletion,
  getPerfectDaysStreak,
  getWeekDays,
  isLogged,
  today,
} from "../../utils/habits";
import { HEATMAP_WEEKS } from "./constants";
import type { HeatCell, UseProgressSummaryResult } from "./types";
import { getHeatLevel } from "./utils";

/** Progress of the selected day, the perfect-days streak and the last 26 weeks */
export const useProgressSummary = (): UseProgressSummaryResult => {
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
    const firstDay = addDays(getWeekDays(todayDate)[0], -7 * (HEATMAP_WEEKS - 1));
    return Array.from({ length: HEATMAP_WEEKS * 7 }, (_, index) => {
      const date = addDays(firstDay, index);
      const isFuture = date > todayDate;
      return {
        date,
        level: isFuture ? 0 : getHeatLevel(getCompletion(habits, logs, date)),
        isToday: date === todayDate,
        isFuture,
      };
    });
  }, [expanded, habits, logs]);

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
