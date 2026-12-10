import {
  expectRecord,
  readNumber,
  readOptionalString,
  readString,
} from "@/shared/lib/api";
import type { LogEntry } from "@/features/habits/models";

const LABEL = "log";

/**
 * @param value - one raw log from the API
 * @returns the validated log
 * @throws ApiValidationError when a field is missing or has the wrong type
 */
export const parseLog = (value: unknown): LogEntry => {
  const record = expectRecord(value, LABEL);
  return {
    id: readNumber(record, "id", LABEL),
    clientId: readString(record, "clientId", LABEL),
    habitId: readNumber(record, "habitId", LABEL),
    logDate: readString(record, "logDate", LABEL),
    createdAt: readString(record, "createdAt", LABEL),
    updatedAt: readString(record, "updatedAt", LABEL),
    deletedAt: readOptionalString(record, "deletedAt", LABEL),
  };
};

/** @returns whether the log has not been soft-deleted */
export const isLiveLog = (log: LogEntry): boolean => log.deletedAt === undefined;

/**
 * @param logs - logs to filter
 * @param from - first day, `YYYY-MM-DD` (inclusive)
 * @param to - last day, `YYYY-MM-DD` (inclusive)
 * @returns logs whose day is inside the range
 */
export const filterLogsByRange = (logs: LogEntry[], from: string, to: string): LogEntry[] =>
  logs.filter((log) => log.logDate >= from && log.logDate <= to);

/**
 * @param logs - known live logs
 * @param habitId - habit to look for
 * @param date - day, `YYYY-MM-DD`
 * @returns the id of the log marking that day, if any
 */
export const findLogId = (logs: LogEntry[], habitId: number, date: string): number | undefined =>
  logs.find((log) => log.habitId === habitId && log.logDate === date)?.id;
