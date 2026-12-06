import { useMemo } from "react";
import { useTranslation } from "react-i18next";
import { useHabitsContext } from "../../../habits/providers/Habits";
import { getMonthDays, today } from "../../../habits/utils/habits";
import type { UseCalendarMonthOptions, UseCalendarMonthResult } from "./types";
import { getLeadingBlanks, toCalendarDay } from "./utils";

/** Days of one month with how much got done on each */
export const useCalendarMonth = ({
  year,
  month,
}: UseCalendarMonthOptions): UseCalendarMonthResult => {
  const { t, i18n } = useTranslation("calendar");
  const { habits, logs, selectedDate, selectDate } = useHabitsContext();

  const days = useMemo(() => {
    const todayDate = today();
    return getMonthDays(year, month).map((day) =>
      toCalendarDay(day, {
        habits,
        logs,
        todayDate,
        selectedDate,
        language: i18n.resolvedLanguage,
        t,
      })
    );
  }, [year, month, habits, logs, selectedDate, t, i18n.resolvedLanguage]);

  return { leadingBlanks: getLeadingBlanks(year, month), days, onPick: selectDate };
};
