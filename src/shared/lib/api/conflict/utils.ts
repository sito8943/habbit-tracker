import { isHttpError } from "@sito/app-core";
import { SyncConflictError } from "./SyncConflictError";

export const CONFLICT_STATUS = 409;

/**
 * @param error - caught from an HTTP call
 * @returns a typed conflict for a 409 whose body is `{ conflicts: [...] }`; the error itself otherwise
 */
export const toSyncConflictError = (error: unknown): unknown => {
  if (!isHttpError(error, CONFLICT_STATUS)) return error;
  const body = error.body;
  const conflicts =
    typeof body === "object" && body !== null && "conflicts" in body
      ? (body as { conflicts: unknown }).conflicts
      : undefined;
  if (!Array.isArray(conflicts)) return error;
  return new SyncConflictError(
    conflicts.filter(
      (row): row is Record<string, unknown> => typeof row === "object" && row !== null
    )
  );
};

/** @returns the `updatedAt` the server reported for the row with this id, if it did */
export const getConflictUpdatedAt = (error: SyncConflictError, id: number): string | undefined => {
  const row = error.conflicts.find((conflict) => conflict.id === id);
  return typeof row?.updatedAt === "string" ? row.updatedAt : undefined;
};

/** @returns whether the error is a conflict reported by {@link toSyncConflictError} */
export const isSyncConflictError = (error: unknown): error is SyncConflictError =>
  error instanceof SyncConflictError;
