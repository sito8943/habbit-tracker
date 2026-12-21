import { useCallback, useState } from "react";
import { useTranslation } from "react-i18next";
import { useTrackFeature } from "@/shared/lib/featureUsage";
import { useHabitsContext } from "@/features/habits/providers/Habits";
import { today } from "@/features/habits/utils/habits";
import { MONTH_LABEL_FORMAT } from "./constants";
import type { UseCalendarViewResult } from "./types";
import { capitalizeFirst, getMonthOf, shiftMonth } from "./utils";

/** Which month the grid shows; starts on the month of the selected day */
export const useCalendarView = (): UseCalendarViewResult => {
  const { i18n } = useTranslation();
  const { selectedDate, selectDate } = useHabitsContext();
  const track = useTrackFeature();
  const [visible, setVisible] = useState(() => getMonthOf(selectedDate));
  const current = getMonthOf(today());

  const onPrev = useCallback(() => {
    setVisible((month) => shiftMonth(month, -1));
    track("calendar.change_month");
  }, [track]);
  const onNext = useCallback(() => {
    setVisible((month) => shiftMonth(month, 1));
    track("calendar.change_month");
  }, [track]);
  const onToday = useCallback(() => {
    const todayDate = today();
    setVisible(getMonthOf(todayDate));
    selectDate(todayDate);
    track("calendar.go_today");
  }, [selectDate, track]);

  return {
    ...visible,
    monthLabel: capitalizeFirst(
      new Date(visible.year, visible.month, 1).toLocaleDateString(
        i18n.resolvedLanguage,
        MONTH_LABEL_FORMAT
      ),
      i18n.resolvedLanguage
    ),
    isCurrentMonth: visible.year === current.year && visible.month === current.month,
    onPrev,
    onNext,
    onToday,
  };
};
