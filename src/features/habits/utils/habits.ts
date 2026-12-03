import type { LogEntry } from "../models";

/**
 * @param date - any date
 * @returns its local calendar day as `YYYY-MM-DD` (the server stores the user's local day)
 */
export function formatDate(date: Date): string {
  const year = String(date.getFullYear()).padStart(4, "0");
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function today(): string {
  return formatDate(new Date());
}

export function isLogged(logs: LogEntry[], habitId: number, date: string): boolean {
  return logs.some((l) => l.habitId === habitId && l.logDate === date);
}

export function hasAnyLog(logs: LogEntry[], date: string): boolean {
  return logs.some((l) => l.logDate === date);
}

export function getStreak(logs: LogEntry[], habitId: number): number {
  let streak = 0;
  const date = new Date();
  while (true) {
    const dateStr = formatDate(date);
    if (!isLogged(logs, habitId, dateStr)) break;
    streak++;
    date.setDate(date.getDate() - 1);
  }
  return streak;
}

export function getMonthDays(year: number, month: number): Date[] {
  const days: Date[] = [];
  const date = new Date(year, month, 1);
  while (date.getMonth() === month) {
    days.push(new Date(date));
    date.setDate(date.getDate() + 1);
  }
  return days;
}
