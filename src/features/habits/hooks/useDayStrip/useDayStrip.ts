import { useMemo } from "react";
import { useHabitsContext } from "../../providers/Habits";
import { getCompletion, getWeekDays, parseDate, today } from "../../utils/habits";
import { WEEKDAY_SHORT_NAMES } from "../../utils/constants";
import { DAY_LABEL_FORMAT } from "./constants";
import type { UseDayStripResult } from "./types";
import { getDayFill } from "./utils";

/** The week of the selected day, Monday first, with how much got done each day */
export const useDayStrip = (): UseDayStripResult => {
  const { habits, logs, selectedDate, selectDate } = useHabitsContext();

  const days = useMemo(() => {
    const todayDate = today();
    return getWeekDays(selectedDate).map((date, index) => {
      const isFuture = date > todayDate;
      return {
        date,
        dayOfMonth: parseDate(date).getDate(),
        weekday: WEEKDAY_SHORT_NAMES[index],
        label: parseDate(date).toLocaleDateString(undefined, DAY_LABEL_FORMAT),
        isToday: date === todayDate,
        isSelected: date === selectedDate,
        isFuture,
        fill: isFuture ? "none" : getDayFill(getCompletion(habits, logs, date)),
      } as const;
    });
  }, [habits, logs, selectedDate]);

  return { days, onPick: selectDate };
};
