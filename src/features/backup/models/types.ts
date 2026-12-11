import type { HabitFrequency, HabitKind } from "@/features/habits/models";

/** A category as written to a backup (server timestamps and deletion left out) */
export interface BackupCategory {
  id: number;
  clientId: string;
  name: string;
  /** `#RRGGBB` */
  color: string;
  icon?: string;
  prefabKey?: string;
}

/** A habit as written to a backup */
export interface BackupHabit {
  id: number;
  clientId: string;
  name: string;
  /** `#RRGGBB` */
  color: string;
  icon?: string;
  kind: HabitKind;
  frequency: HabitFrequency;
  frequencyValue: number;
  goal?: number;
  /** `YYYY-MM-DD` */
  startDate: string;
  /** `YYYY-MM-DD` */
  endDate?: string;
  /** `HH:mm` */
  time?: string;
  /** `id` of a category of the same file */
  categoryId?: number;
}

/** A done day as written to a backup */
export interface BackupLog {
  id: number;
  clientId: string;
  /** `id` of a habit of the same file */
  habitId: number;
  /** `YYYY-MM-DD` */
  logDate: string;
}

/** What a backup holds; ids link the three lists inside the file only */
export interface BackupData {
  categories: BackupCategory[];
  habits: BackupHabit[];
  logs: BackupLog[];
}

/** The JSON file: the sync API shapes under a small envelope */
export interface BackupFile extends BackupData {
  app: "focus-habit";
  version: 1;
  /** ISO-8601 instant */
  exportedAt: string;
}

/** Why a file was refused; `detail` is the first problem found, in English */
export type BackupErrorCode = "notJson" | "notBackup" | "version" | "shape";

export interface BackupError {
  code: BackupErrorCode;
  detail?: string;
}

export type ParseBackupResult = { ok: true; data: BackupData } | { ok: false; error: BackupError };
