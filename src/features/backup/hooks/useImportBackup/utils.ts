import type { BackupData } from "@/features/backup/models/types";
import type { BackupProgress } from "@/features/backup/entities/types";
import type { ImportCounts } from "./types";

export const countBackup = ({ habits, logs, categories }: BackupData): ImportCounts => ({
  habits: habits.length,
  logs: logs.length,
  categories: categories.length,
});

/** i18n key (under `settings.data.progress`) and count of an import step */
export const importProgressText = (
  progress: BackupProgress | null,
  isReading: boolean
): { key: "reading" | BackupProgress["phase"]; count: number } | null => {
  if (isReading) return { key: "reading", count: 0 };
  if (!progress) return null;
  return { key: progress.phase, count: progress.count };
};
