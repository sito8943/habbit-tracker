import { useCallback, useState } from "react";
import { useHabitsContext } from "../../../habits/providers/Habits";
import { today } from "../../../habits/utils/habits";
import { MONTH_LABEL_FORMAT } from "./constants";
import type { UseCalendarViewResult } from "./types";
import { getMonthOf, shiftMonth } from "./utils";

/** Which month the grid shows; starts on the month of the selected day */
export const useCalendarView = (): UseCalendarViewResult => {
  const { selectedDate, selectDate } = useHabitsContext();
  const [visible, setVisible] = useState(() => getMonthOf(selectedDate));
  const current = getMonthOf(today());

  const onPrev = useCallback(() => setVisible((month) => shiftMonth(month, -1)), []);
  const onNext = useCallback(() => setVisible((month) => shiftMonth(month, 1)), []);
  const onToday = useCallback(() => {
    const todayDate = today();
    setVisible(getMonthOf(todayDate));
    selectDate(todayDate);
  }, [selectDate]);

  return {
    ...visible,
    monthLabel: new Date(visible.year, visible.month, 1).toLocaleDateString(
      undefined,
      MONTH_LABEL_FORMAT
    ),
    isCurrentMonth: visible.year === current.year && visible.month === current.month,
    onPrev,
    onNext,
    onToday,
  };
};
