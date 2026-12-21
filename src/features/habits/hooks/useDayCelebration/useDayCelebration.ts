import { useEffect, useMemo, useRef, useState } from "react";
import { useWeekStart } from "@/features/settings/providers/WeekStart";
import { useHabitsContext } from "@/features/habits/providers/Habits";
import { today } from "@/features/habits/utils/habits";
import { createSchedules, dayCompletion } from "@/features/habits/utils/schedule";
import { CELEBRATION_DURATION_MS } from "./constants";
import { markCelebrated, wasCelebrated } from "./utils";

/**
 * True for a couple of seconds when the last due habit of today gets checked (not when opening an
 * already complete day, not on other days), at most once per day. Mirrors mobile's TodayScreen.
 */
export const useDayCelebration = (): boolean => {
  const { habits, logs, selectedDate, isLoading } = useHabitsContext();
  const { weekStart } = useWeekStart();
  const [visible, setVisible] = useState(false);
  const previous = useRef<{ date: string; allDone: boolean } | null>(null);

  const schedules = useMemo(
    () => createSchedules(habits ?? [], logs ?? [], weekStart),
    [habits, logs, weekStart]
  );
  const allDone = dayCompletion(schedules, selectedDate) === 1;

  useEffect(() => {
    if (isLoading) return;
    const before = previous.current;
    previous.current = { date: selectedDate, allDone };
    const day = today();
    if (
      before &&
      before.date === selectedDate &&
      !before.allDone &&
      allDone &&
      selectedDate === day &&
      !wasCelebrated(day)
    ) {
      markCelebrated(day);
      setVisible(true);
    }
  }, [isLoading, selectedDate, allDone]);

  useEffect(() => {
    if (!visible) return;
    const timer = window.setTimeout(() => setVisible(false), CELEBRATION_DURATION_MS);
    return () => window.clearTimeout(timer);
  }, [visible]);

  return visible;
};
