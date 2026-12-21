import { useCallback, useMemo, useState } from "react";
import { useTrackFeature } from "@/shared/lib/featureUsage";
import { useWeekStart } from "@/features/settings/providers/WeekStart";
import { useHabitsContext } from "@/features/habits/providers/Habits";
import { addDays, today } from "@/features/habits/utils/habits";
import {
  createSchedules,
  dayCompletion,
  perfectDaysStreak,
} from "@/features/habits/utils/schedule";
import { HEATMAP_MAX_DAYS, HEATMAP_ROWS } from "./constants";
import type { HeatCell, UseProgressSummaryResult } from "./types";
import { getHeatLevel } from "./utils";

/**
 * Progress of the selected day, the perfect-days streak and the last `columns * 4` days
 * (capped at 371), oldest first, ending today
 */
export const useProgressSummary = (columns: number): UseProgressSummaryResult => {
  const { habits, logs, selectedDate } = useHabitsContext();
  const { weekStart } = useWeekStart();
  const track = useTrackFeature();
  const [expanded, setExpanded] = useState(true);

  const toggleExpanded = useCallback(() => {
    setExpanded((current) => !current);
    track("today.toggle_progress_summary");
  }, [track]);

  const schedules = useMemo(
    () => createSchedules(habits ?? [], logs ?? [], weekStart),
    [habits, logs, weekStart]
  );
  const due = useMemo(
    () => schedules.filter((schedule) => schedule.isDue(selectedDate)),
    [schedules, selectedDate]
  );
  const doneCount = due.filter((schedule) => schedule.isDone(selectedDate)).length;
  const total = due.length;

  const streak = useMemo(
    () => perfectDaysStreak((day) => dayCompletion(schedules, day), today()),
    [schedules]
  );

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
        level: isFuture ? 0 : getHeatLevel(dayCompletion(schedules, date) ?? 0),
        isToday: date === todayDate,
        isFuture,
      };
    });
  }, [expanded, columns, schedules]);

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
