/** Thrown when the server refused a PATCH because the row changed (or was deleted) on another device */
export class SyncConflictError extends Error {
  /** The rows as the server has them now (soft-deleted ones carry `deletedAt`) */
  readonly conflicts: Record<string, unknown>[];
  /** Whether a conflicting row was deleted elsewhere */
  readonly deleted: boolean;

  constructor(conflicts: Record<string, unknown>[]) {
    super("Conflict");
    this.name = "SyncConflictError";
    this.conflicts = conflicts;
    this.deleted = conflicts.some((row) => typeof row.deletedAt === "string" && row.deletedAt);
  }
}
