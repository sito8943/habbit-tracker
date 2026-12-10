import { parseCategory } from "@/features/categories/entities/categories/utils";
import { parseHabit } from "@/features/habits/entities/habits/utils";
import { parseLog } from "@/features/habits/entities/habitLogs/utils";
import type { GuestData } from "./types";

export const emptyGuestData = (): GuestData => ({
  categories: [],
  habits: [],
  logs: [],
  nextId: 1,
});

/** @returns the items that parse; invalid ones are dropped */
const parseEach = <T>(value: unknown, parse: (item: unknown) => T): T[] => {
  if (!Array.isArray(value)) return [];
  return value.flatMap((item) => {
    try {
      return [parse(item)];
    } catch {
      return [];
    }
  });
};

/**
 * @param raw - stored JSON, or null when nothing is stored
 * @returns validated guest data; empty when missing or unreadable
 */
export const parseGuestData = (raw: string | null): GuestData => {
  if (!raw) return emptyGuestData();
  try {
    const stored: unknown = JSON.parse(raw);
    if (typeof stored !== "object" || stored === null) return emptyGuestData();
    const record = stored as Record<string, unknown>;
    const categories = parseEach(record.categories, parseCategory);
    const habits = parseEach(record.habits, parseHabit);
    const logs = parseEach(record.logs, parseLog);
    const maxId = Math.max(
      0,
      ...categories.map((c) => c.id),
      ...habits.map((h) => h.id),
      ...logs.map((l) => l.id)
    );
    const nextId =
      typeof record.nextId === "number" && record.nextId > maxId ? record.nextId : maxId + 1;
    return { categories, habits, logs, nextId };
  } catch {
    return emptyGuestData();
  }
};
