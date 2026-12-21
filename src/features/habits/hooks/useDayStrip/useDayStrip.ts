import { useCallback, useMemo } from "react";
import { useTranslation } from "react-i18next";
import { useTrackFeature } from "@/shared/lib/featureUsage";
import { useWeekStart } from "@/features/settings/providers/WeekStart";
import { useHabitsContext } from "@/features/habits/providers/Habits";
import { getWeekdaysFrom, getWeekDays, parseDate, today } from "@/features/habits/utils/habits";
import { createSchedules, dayCompletion } from "@/features/habits/utils/schedule";
import { DAY_LABEL_FORMAT } from "./constants";
import type { UseDayStripResult } from "./types";
import { getDayFill } from "./utils";

/** The week of the selected day, starting on the chosen day, with how much got done each day */
export const useDayStrip = (): UseDayStripResult => {
  const { t, i18n } = useTranslation("habits");
  const { habits, logs, selectedDate, selectDate } = useHabitsContext();
  const { weekStart } = useWeekStart();
  const track = useTrackFeature();

  const schedules = useMemo(
    () => createSchedules(habits ?? [], logs ?? [], weekStart),
    [habits, logs, weekStart]
  );

  const days = useMemo(() => {
    const todayDate = today();
    const weekdays = getWeekdaysFrom(weekStart);
    return getWeekDays(selectedDate, weekStart).map((date, index) => {
      const isFuture = date > todayDate;
      return {
        date,
        dayOfMonth: parseDate(date).getDate(),
        weekday: t(`weekdays.short.${weekdays[index]}`),
        label: parseDate(date).toLocaleDateString(i18n.resolvedLanguage, DAY_LABEL_FORMAT),
        isToday: date === todayDate,
        isSelected: date === selectedDate,
        isFuture,
        fill: isFuture ? "none" : getDayFill(dayCompletion(schedules, date) ?? 0),
      } as const;
    });
  }, [schedules, selectedDate, weekStart, t, i18n.resolvedLanguage]);

  const onPick = useCallback(
    (date: string) => {
      selectDate(date);
      track("today.select_day");
    },
    [selectDate, track]
  );

  return { days, onPick };
};
