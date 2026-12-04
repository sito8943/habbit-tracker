import type { DayFill } from "../../../habits/hooks";
import type { VisibleMonth } from "../useCalendarView";

export type UseCalendarMonthOptions = VisibleMonth;

export type CalendarDay = {
  /** `YYYY-MM-DD` */
  date: string;
  dayOfMonth: number;
  /** Habits logged that day */
  done: number;
  /** Habits that had started that day */
  total: number;
  fill: DayFill;
  isToday: boolean;
  isSelected: boolean;
  isFuture: boolean;
  /** Date and progress in words, for screen readers */
  label: string;
};

export type UseCalendarMonthResult = {
  /** Empty cells before day 1 (weeks start on Monday) */
  leadingBlanks: number;
  days: CalendarDay[];
  onPick: (date: string) => void;
};
