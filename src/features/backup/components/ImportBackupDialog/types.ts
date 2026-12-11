import type { ImportCounts } from "@/features/backup/hooks/useImportBackup";

export type ImportBackupDialogProps = {
  open: boolean;
  counts: ImportCounts;
  isImporting: boolean;
  onCancel: () => void;
  onConfirm: () => void;
};
