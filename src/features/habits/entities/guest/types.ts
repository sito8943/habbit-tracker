import type { Category } from "@/features/categories/models";
import type { Habit, LogEntry } from "@/features/habits/models";

/** Everything guest mode keeps in this browser */
export interface GuestData {
  categories: Category[];
  habits: Habit[];
  logs: LogEntry[];
  /** Next local id for a category, habit or log */
  nextId: number;
}

/** Minimal storage the guest store needs (localStorage in the app) */
export type GuestStorage = Pick<Storage, "getItem" | "setItem">;
