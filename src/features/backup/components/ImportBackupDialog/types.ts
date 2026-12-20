import type { ImportCounts } from "@/features/backup/hooks/useImportBackup";

export type ImportBackupDialogProps = {
  open: boolean;
  counts: ImportCounts;
  isImporting: boolean;
  /** What the import is doing now, while it runs */
  progressText?: string | null;
  onCancel: () => void;
  onConfirm: () => void;
};
