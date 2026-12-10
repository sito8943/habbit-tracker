import { useMemo } from "react";
import { useTranslation } from "react-i18next";
import { useHabitsContext } from "@/features/habits/providers/Habits";
import { getWeekDays, parseDate, today } from "@/features/habits/utils/habits";
import { createSchedules, dayCompletion } from "@/features/habits/utils/schedule";
import { WEEKDAYS } from "@/features/habits/utils/constants";
import { DAY_LABEL_FORMAT } from "./constants";
import type { UseDayStripResult } from "./types";
import { getDayFill } from "./utils";

/** The week of the selected day, Monday first, with how much got done each day */
export const useDayStrip = (): UseDayStripResult => {
  const { t, i18n } = useTranslation("habits");
  const { habits, logs, selectedDate, selectDate } = useHabitsContext();

  const schedules = useMemo(() => createSchedules(habits, logs), [habits, logs]);

  const days = useMemo(() => {
    const todayDate = today();
    return getWeekDays(selectedDate).map((date, index) => {
      const isFuture = date > todayDate;
      return {
        date,
        dayOfMonth: parseDate(date).getDate(),
        weekday: t(`weekdays.short.${WEEKDAYS[index]}`),
        label: parseDate(date).toLocaleDateString(i18n.resolvedLanguage, DAY_LABEL_FORMAT),
        isToday: date === todayDate,
        isSelected: date === selectedDate,
        isFuture,
        fill: isFuture ? "none" : getDayFill(dayCompletion(schedules, date) ?? 0),
      } as const;
    });
  }, [schedules, selectedDate, t, i18n.resolvedLanguage]);

  return { days, onPick: selectDate };
};
