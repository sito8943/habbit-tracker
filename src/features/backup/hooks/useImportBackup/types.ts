import type { BackupProgress } from "@/features/backup/entities/types";
import type { BackupData, BackupError } from "@/features/backup/models/types";

export type ImportCounts = { habits: number; logs: number; categories: number };

export type ImportBackupState = {
  /** A valid file waiting for the user to confirm */
  pending: BackupData | null;
  /** Why the chosen file was refused */
  fileError: BackupError | null;
  /** The write failed (the file itself was valid) */
  importFailed: boolean;
  /** Counts of the last import that went through */
  imported: ImportCounts | null;
  isImporting: boolean;
  /** The chosen file is being read and checked */
  isReading: boolean;
  /** Where the import is while `isImporting` */
  progress: BackupProgress | null;
};
