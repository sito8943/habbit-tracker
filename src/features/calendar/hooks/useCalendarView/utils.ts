import { parseDate } from "@/features/habits/utils/habits";
import type { VisibleMonth } from "./types";

/** @param day - `YYYY-MM-DD` */
export const getMonthOf = (day: string): VisibleMonth => {
  const date = parseDate(day);
  return { year: date.getFullYear(), month: date.getMonth() };
};

/** @returns the month `amount` months after `from` (negative goes back) */
export const shiftMonth = (from: VisibleMonth, amount: number): VisibleMonth => {
  const date = new Date(from.year, from.month + amount, 1);
  return { year: date.getFullYear(), month: date.getMonth() };
};

/** @returns `text` with only its first letter upper-cased ("desembre del 2026" -> "Desembre del 2026") */
export const capitalizeFirst = (text: string, language?: string): string =>
  text.charAt(0).toLocaleUpperCase(language) + text.slice(1);
