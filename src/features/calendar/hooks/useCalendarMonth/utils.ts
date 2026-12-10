import type { TFunction } from "i18next";
import type { WeekStart } from "@/features/habits/models";
import { getDayFill } from "@/features/habits/hooks";
import { formatDate, getWeekStartOffset } from "@/features/habits/utils/habits";
import type { HabitSchedule } from "@/features/habits/utils/schedule";
import { DAY_LABEL_FORMAT } from "./constants";
import type { CalendarDay } from "./types";

/** @returns empty cells before day 1 of the month, weeks starting on `weekStart` */
export const getLeadingBlanks = (year: number, month: number, weekStart: WeekStart): number =>
  getWeekStartOffset(new Date(year, month, 1).getDay(), weekStart);

type DayContext = {
  /** One per habit */
  schedules: HabitSchedule[];
  todayDate: string;
  selectedDate: string;
  /** Active language, for the date */
  language: string | undefined;
  t: TFunction<"calendar">;
};

export const toCalendarDay = (
  day: Date,
  { schedules, todayDate, selectedDate, language, t }: DayContext
): CalendarDay => {
  const date = formatDate(day);
  const isFuture = date > todayDate;
  const due = schedules.filter((schedule) => schedule.isDue(date));
  const done = isFuture ? 0 : due.filter((schedule) => schedule.isDone(date)).length;
  const total = due.length;
  const dayLabel = day.toLocaleDateString(language, DAY_LABEL_FORMAT);
  return {
    date,
    dayOfMonth: day.getDate(),
    done,
    total,
    fill: isFuture || total === 0 ? "none" : getDayFill(done / total),
    isToday: date === todayDate,
    isSelected: date === selectedDate,
    isFuture,
    label: isFuture
      ? t("day.labelUpcoming", { date: dayLabel })
      : t("day.label", { date: dayLabel, done, total }),
  };
};
