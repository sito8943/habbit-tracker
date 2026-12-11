import type { BackupData } from "@/features/backup/models/types";
import type { ImportCounts } from "./types";

export const countBackup = ({ habits, logs, categories }: BackupData): ImportCounts => ({
  habits: habits.length,
  logs: logs.length,
  categories: categories.length,
});
