import type { LogEntry } from "@/features/habits/models";

export type ToggleLogInput = {
  habitId: number;
  /** `YYYY-MM-DD` */
  date: string;
  /** Id of the live log for that habit and day, when the day is already done */
  existingLogId?: number;
};

/** Create body of POST /logs/batch (server fields excluded) */
export type LogCreatePayload = Pick<LogEntry, "clientId" | "habitId" | "logDate">;

export interface LogsClientContract {
  /** Live logs (soft-deleted rows are dropped) */
  listLogs: () => Promise<LogEntry[]>;
  /** Marks a day as done; the server restores an existing row for the same habit and day */
  createLog: (habitId: number, date: string) => Promise<number>;
  deleteLogs: (ids: number[]) => Promise<void>;
  /** Deletes the log when `existingLogId` is set, creates it otherwise */
  toggleLog: (input: ToggleLogInput) => Promise<number | null>;
}
