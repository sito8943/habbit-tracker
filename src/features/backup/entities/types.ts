import type { BackupData } from "@/features/backup/models/types";

export interface BackupClientContract {
  /**
   * Merges a validated backup into the current user's data: rows with a known `clientId` are
   * updated, the rest are added, nothing is deleted. Repeating it is safe.
   */
  importBackup: (data: BackupData) => Promise<void>;
}
