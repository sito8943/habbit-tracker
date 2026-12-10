import { HabitKind, type Habit, type LogEntry } from "@/features/habits/models";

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

/**
 * @param day - `YYYY-MM-DD`
 * @returns that local day at noon (noon keeps DST shifts from moving the day)
 */
export function parseDate(day: string): Date {
  const [year, month, date] = day.split("-").map(Number);
  return new Date(year, month - 1, date, 12);
}

/**
 * @param day - `YYYY-MM-DD`
 * @param amount - days to add (negative goes back)
 * @returns the shifted day as `YYYY-MM-DD`
 */
export function addDays(day: string, amount: number): string {
  const date = parseDate(day);
  date.setDate(date.getDate() + amount);
  return formatDate(date);
}

export function today(): string {
  return formatDate(new Date());
}

/** Quit habits log relapses instead of completions */
export function isQuitHabit(habit: Pick<Habit, "kind">): boolean {
  return habit.kind === HabitKind.Quit;
}

export function isLogged(logs: LogEntry[], habitId: number, date: string): boolean {
  return logs.some((l) => l.habitId === habitId && l.logDate === date);
}

export function hasAnyLog(logs: LogEntry[], date: string): boolean {
  return logs.some((l) => l.logDate === date);
}

/** Days logged for one habit, for fast lookups */
export function getLoggedDays(logs: LogEntry[], habitId: number): Set<string> {
  return new Set(logs.filter((l) => l.habitId === habitId).map((l) => l.logDate));
}

/** Between the start and the end day, both included (no end = open) */
export function isActive(habit: Pick<Habit, "startDate" | "endDate">, day: string): boolean {
  return (!habit.startDate || habit.startDate <= day) && (!habit.endDate || day <= habit.endDate);
}

/** Habits that had started by `day` and are not over */
export function getActiveHabits(habits: Habit[], day: string): Habit[] {
  return habits.filter((habit) => isActive(habit, day));
}

/**
 * @param day - `YYYY-MM-DD`
 * @returns the seven days (Monday first) of the week holding `day`
 */
export function getWeekDays(day: string): string[] {
  const offset = (parseDate(day).getDay() + 6) % 7;
  const monday = addDays(day, -offset);
  return Array.from({ length: 7 }, (_, index) => addDays(monday, index));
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
