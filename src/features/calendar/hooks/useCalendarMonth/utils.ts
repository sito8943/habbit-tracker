import { getDayFill } from "../../../habits/hooks";
import type { Habit, LogEntry } from "../../../habits/models";
import { formatDate, getActiveHabits, isLogged } from "../../../habits/utils/habits";
import { CALENDAR_DAY_TEXT, DAY_LABEL_FORMAT } from "./constants";
import type { CalendarDay } from "./types";

/** @returns empty cells before day 1 of the month, weeks starting on Monday */
export const getLeadingBlanks = (year: number, month: number): number =>
  (new Date(year, month, 1).getDay() + 6) % 7;

type DayContext = {
  habits: Habit[];
  logs: LogEntry[];
  todayDate: string;
  selectedDate: string;
};

export const toCalendarDay = (
  day: Date,
  { habits, logs, todayDate, selectedDate }: DayContext
): CalendarDay => {
  const date = formatDate(day);
  const isFuture = date > todayDate;
  const active = getActiveHabits(habits, date);
  const done = isFuture ? 0 : active.filter((habit) => isLogged(logs, habit.id, date)).length;
  const total = active.length;
  const progress = isFuture ? CALENDAR_DAY_TEXT.upcoming : CALENDAR_DAY_TEXT.progress(done, total);
  return {
    date,
    dayOfMonth: day.getDate(),
    done,
    total,
    fill: isFuture || total === 0 ? "none" : getDayFill(done / total),
    isToday: date === todayDate,
    isSelected: date === selectedDate,
    isFuture,
    label: `${day.toLocaleDateString(undefined, DAY_LABEL_FORMAT)}, ${progress}`,
  };
};
