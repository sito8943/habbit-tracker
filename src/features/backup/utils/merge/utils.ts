import type { Category } from "@/features/categories/models";
import type { Habit, LogEntry } from "@/features/habits/models";
import type { GuestData } from "@/features/habits/entities/guest";
import type { BackupData } from "@/features/backup/models/types";

/**
 * Merges a validated backup into the guest data: rows with a known `clientId` are replaced by the
 * file's, the rest are added with fresh local ids; a day already marked stays as it is.
 * @param current - what the browser keeps now
 * @param backup - validated backup
 * @param now - ISO instant for the rows it writes
 * @returns the next guest data (the input is not changed)
 */
export const mergeGuestData = (current: GuestData, backup: BackupData, now: string): GuestData => {
  let nextId = current.nextId;
  const categories = [...current.categories];
  const habits = [...current.habits];
  const logs = [...current.logs];

  const categoryIds = new Map<number, number>();
  for (const row of backup.categories) {
    const index = categories.findIndex((category) => category.clientId === row.clientId);
    const base = index >= 0 ? categories[index] : undefined;
    const category: Category = {
      id: base?.id ?? nextId++,
      clientId: row.clientId,
      name: row.name,
      color: row.color,
      icon: row.icon,
      prefabKey: row.prefabKey,
      createdAt: base?.createdAt ?? now,
      updatedAt: now,
    };
    if (index >= 0) categories[index] = category;
    else categories.push(category);
    categoryIds.set(row.id, category.id);
  }

  const habitIds = new Map<number, number>();
  for (const row of backup.habits) {
    const index = habits.findIndex((habit) => habit.clientId === row.clientId);
    const base = index >= 0 ? habits[index] : undefined;
    const habit: Habit = {
      id: base?.id ?? nextId++,
      clientId: row.clientId,
      name: row.name,
      color: row.color,
      icon: row.icon,
      kind: row.kind,
      frequency: row.frequency,
      frequencyValue: row.frequencyValue,
      goal: row.goal,
      startDate: row.startDate,
      endDate: row.endDate,
      time: row.time,
      categoryId: row.categoryId === undefined ? undefined : categoryIds.get(row.categoryId),
      createdAt: base?.createdAt ?? now,
      updatedAt: now,
    };
    if (index >= 0) habits[index] = habit;
    else habits.push(habit);
    habitIds.set(row.id, habit.id);
  }

  for (const row of backup.logs) {
    const habitId = habitIds.get(row.habitId);
    if (habitId === undefined) continue;
    if (logs.some((log) => log.habitId === habitId && log.logDate === row.logDate)) continue;
    logs.push({
      id: nextId++,
      clientId: row.clientId,
      habitId,
      logDate: row.logDate,
      createdAt: now,
      updatedAt: now,
    } satisfies LogEntry);
  }

  return { categories, habits, logs, nextId };
};
