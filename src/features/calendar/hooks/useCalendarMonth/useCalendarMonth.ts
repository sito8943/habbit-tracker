import { useCallback, useMemo } from "react";
import { useTranslation } from "react-i18next";
import { useTrackFeature } from "@/shared/lib/featureUsage";
import { useWeekStart } from "@/features/settings/providers/WeekStart";
import { useHabitsContext } from "@/features/habits/providers/Habits";
import { getMonthDays, today } from "@/features/habits/utils/habits";
import { createSchedules } from "@/features/habits/utils/schedule";
import type { UseCalendarMonthOptions, UseCalendarMonthResult } from "./types";
import { getLeadingBlanks, toCalendarDay } from "./utils";

/** Days of one month with how much got done on each */
export const useCalendarMonth = ({
  year,
  month,
}: UseCalendarMonthOptions): UseCalendarMonthResult => {
  const { t, i18n } = useTranslation("calendar");
  const { habits, logs, selectedDate, selectDate } = useHabitsContext();
  const { weekStart } = useWeekStart();
  const track = useTrackFeature();

  const schedules = useMemo(
    () => createSchedules(habits ?? [], logs ?? [], weekStart),
    [habits, logs, weekStart]
  );

  const days = useMemo(() => {
    const todayDate = today();
    return getMonthDays(year, month).map((day) =>
      toCalendarDay(day, {
        schedules,
        todayDate,
        selectedDate,
        language: i18n.resolvedLanguage,
        t,
      })
    );
  }, [year, month, schedules, selectedDate, t, i18n.resolvedLanguage]);

  const onPick = useCallback(
    (date: string) => {
      selectDate(date);
      track("calendar.select_day");
    },
    [selectDate, track]
  );

  return { leadingBlanks: getLeadingBlanks(year, month, weekStart), days, onPick };
};
