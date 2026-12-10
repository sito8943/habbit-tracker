import type { Habit, LogEntry } from "@/features/habits/models";

/** Everything guest mode keeps in this browser */
export interface GuestData {
  habits: Habit[];
  logs: LogEntry[];
  /** Next local id for a habit or log */
  nextId: number;
}

/** Minimal storage the guest store needs (localStorage in the app) */
export type GuestStorage = Pick<Storage, "getItem" | "setItem">;
