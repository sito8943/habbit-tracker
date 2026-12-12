import type { QueryClient } from "@tanstack/react-query";
import { expectRecord, readNumber, readOptionalString, readString } from "@/shared/lib/api";
import type { LogEntry } from "@/features/habits/models";
import { OPTIMISTIC_LOG_CLIENT_ID, TOGGLE_LOG_MUTATION_KEY } from "./constants";
import type { ToggleLogInput } from "./types";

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

/**
 * @param habitId - habit being marked
 * @param date - day, `YYYY-MM-DD`
 * @returns a placeholder log shown until the server answers
 */
export const makeOptimisticLog = (habitId: number, date: string): LogEntry => {
  const now = new Date().toISOString();
  return {
    id: -Date.now(),
    clientId: OPTIMISTIC_LOG_CLIENT_ID,
    habitId,
    logDate: date,
    createdAt: now,
    updatedAt: now,
  };
};

/** @returns whether the log is the placeholder of that habit and day */
export const isOptimisticLog = (log: LogEntry, habitId: number, date: string): boolean =>
  log.clientId === OPTIMISTIC_LOG_CLIENT_ID && log.habitId === habitId && log.logDate === date;

/** @returns whether a toggle of that habit and day is still waiting for the server */
export const isPendingToggle = (queryClient: QueryClient, habitId: number, date: string): boolean =>
  queryClient.isMutating({
    mutationKey: TOGGLE_LOG_MUTATION_KEY,
    predicate: (mutation) => {
      const input = mutation.state.variables as Partial<ToggleLogInput> | undefined;
      return input?.habitId === habitId && input.date === date;
    },
  }) > 0;
