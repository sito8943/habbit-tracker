import type { BackupData } from "@/features/backup/models/types";

/** Where a long import is: reading what the user has, then merging each kind of row */
export type BackupProgress = {
  phase: "existing" | "categories" | "habits" | "logs";
  /** Rows of the file that this phase merges (0 while reading the current data) */
  count: number;
};

export interface BackupClientContract {
  /**
   * Merges a validated backup into the current user's data: rows with a known `clientId` are
   * updated, the rest are added, nothing is deleted. Repeating it is safe.
   */
  importBackup: (
    data: BackupData,
    onProgress?: (progress: BackupProgress) => void
  ) => Promise<void>;
}
