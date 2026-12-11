import {
  expectArray,
  expectRecord,
  readNumber,
  readOneOf,
  readOptionalNumber,
  readOptionalString,
  readString,
  type JsonRecord,
} from "@/shared/lib/api";
import {
  CATEGORY_NAME_MAX_LENGTH,
  CATEGORY_PREFAB_KEY_MAX_LENGTH,
} from "@/features/categories/models";
import type { Category } from "@/features/categories/models";
import {
  HABIT_FREQUENCIES,
  HABIT_KINDS,
  type Habit,
  type LogEntry,
} from "@/features/habits/models";
import { BACKUP_APP, BACKUP_VERSION } from "@/features/backup/models/constants";
import type {
  BackupCategory,
  BackupData,
  BackupFile,
  BackupHabit,
  BackupLog,
  ParseBackupResult,
} from "@/features/backup/models/types";
import {
  BACKUP_FILE_PREFIX,
  CLIENT_ID_MAX_LENGTH,
  COLOR_PATTERN,
  DATE_PATTERN,
  HABIT_NAME_MAX_LENGTH,
  TIME_PATTERN,
} from "./constants";

/** A problem in the file, with where it is */
class BackupShapeError extends Error {}

const check = (condition: boolean, message: string): void => {
  if (!condition) throw new BackupShapeError(message);
};

const pad = (value: number): string => String(value).padStart(2, "0");

/** @returns `focus-habit-YYYY-MM-DD.json` for the local day */
export const backupFileName = (date: Date = new Date()): string =>
  `${BACKUP_FILE_PREFIX}-${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}.json`;

/**
 * @param data - live rows of the current user
 * @param exportedAt - moment of the export
 * @returns the backup file content; logs of unknown habits and categories of unknown habits are dropped
 */
export const buildBackup = (
  data: { categories: Category[]; habits: Habit[]; logs: LogEntry[] },
  exportedAt: Date = new Date()
): BackupFile => {
  const categories: BackupCategory[] = data.categories
    .filter((category) => category.deletedAt === undefined)
    .map(({ id, clientId, name, color, icon, prefabKey }) => ({
      id,
      clientId,
      name,
      color,
      icon,
      prefabKey,
    }));
  const categoryIds = new Set(categories.map((category) => category.id));
  const habits: BackupHabit[] = data.habits
    .filter((habit) => habit.deletedAt === undefined)
    .map((habit) => ({
      id: habit.id,
      clientId: habit.clientId,
      name: habit.name,
      color: habit.color,
      icon: habit.icon,
      kind: habit.kind,
      frequency: habit.frequency,
      frequencyValue: habit.frequencyValue,
      goal: habit.goal,
      startDate: habit.startDate,
      endDate: habit.endDate ?? undefined,
      time: habit.time,
      categoryId:
        habit.categoryId !== undefined && categoryIds.has(habit.categoryId)
          ? habit.categoryId
          : undefined,
    }));
  const habitIds = new Set(habits.map((habit) => habit.id));
  const logs: BackupLog[] = data.logs
    .filter((log) => log.deletedAt === undefined && habitIds.has(log.habitId))
    .map(({ id, clientId, habitId, logDate }) => ({ id, clientId, habitId, logDate }));
  return {
    app: BACKUP_APP,
    version: BACKUP_VERSION,
    exportedAt: exportedAt.toISOString(),
    habits,
    logs,
    categories,
  };
};

/** @returns the file content as pretty JSON */
export const serializeBackup = (file: BackupFile): string => JSON.stringify(file, null, 2);

const readIdentity = (record: JsonRecord, label: string) => {
  const id = readNumber(record, "id", label);
  const clientId = readString(record, "clientId", label);
  check(
    clientId.length >= 1 && clientId.length <= CLIENT_ID_MAX_LENGTH,
    `${label}: invalid "clientId"`
  );
  return { id, clientId };
};

const readColor = (record: JsonRecord, label: string): string => {
  const color = readString(record, "color", label);
  check(COLOR_PATTERN.test(color), `${label}: "color" must be #RRGGBB`);
  return color;
};

const readDate = (record: JsonRecord, key: string, label: string): string | undefined => {
  const value = readOptionalString(record, key, label);
  if (value !== undefined) check(DATE_PATTERN.test(value), `${label}: "${key}" must be YYYY-MM-DD`);
  return value;
};

const parseCategoryItem = (value: unknown, index: number): BackupCategory => {
  const label = `categories[${index}]`;
  const record = expectRecord(value, label);
  const name = readString(record, "name", label);
  check(name.trim() !== "" && name.length <= CATEGORY_NAME_MAX_LENGTH, `${label}: invalid "name"`);
  const prefabKey = readOptionalString(record, "prefabKey", label);
  check(
    prefabKey === undefined || prefabKey.length <= CATEGORY_PREFAB_KEY_MAX_LENGTH,
    `${label}: invalid "prefabKey"`
  );
  return {
    ...readIdentity(record, label),
    name,
    color: readColor(record, label),
    icon: readOptionalString(record, "icon", label),
    prefabKey,
  };
};

const parseHabitItem = (value: unknown, index: number): BackupHabit => {
  const label = `habits[${index}]`;
  const record = expectRecord(value, label);
  const name = readString(record, "name", label);
  check(name.trim() !== "" && name.length <= HABIT_NAME_MAX_LENGTH, `${label}: invalid "name"`);
  const frequencyValue = readNumber(record, "frequencyValue", label);
  check(
    Number.isInteger(frequencyValue) && frequencyValue >= 0,
    `${label}: invalid "frequencyValue"`
  );
  const goal = readOptionalNumber(record, "goal", label);
  check(goal === undefined || (Number.isInteger(goal) && goal > 0), `${label}: invalid "goal"`);
  const startDate = readDate(record, "startDate", label);
  check(startDate !== undefined, `${label}: "startDate" is required`);
  const endDate = readDate(record, "endDate", label);
  check(
    endDate === undefined || endDate >= startDate!,
    `${label}: "endDate" is before "startDate"`
  );
  const time = readOptionalString(record, "time", label);
  check(time === undefined || TIME_PATTERN.test(time), `${label}: "time" must be HH:mm`);
  return {
    ...readIdentity(record, label),
    name,
    color: readColor(record, label),
    icon: readOptionalString(record, "icon", label),
    kind: readOneOf(record, "kind", HABIT_KINDS, label),
    frequency: readOneOf(record, "frequency", HABIT_FREQUENCIES, label),
    frequencyValue,
    goal,
    startDate: startDate!,
    endDate,
    time,
    categoryId: readOptionalNumber(record, "categoryId", label),
  };
};

const parseLogItem = (value: unknown, index: number): BackupLog => {
  const label = `logs[${index}]`;
  const record = expectRecord(value, label);
  const logDate = readDate(record, "logDate", label);
  check(logDate !== undefined, `${label}: "logDate" is required`);
  return {
    ...readIdentity(record, label),
    habitId: readNumber(record, "habitId", label),
    logDate: logDate!,
  };
};

/** Fails when an id or clientId repeats, or a reference points outside the file */
const checkConsistency = ({ categories, habits, logs }: BackupData): void => {
  const unique = (rows: { id: number; clientId: string }[], label: string): Set<number> => {
    const ids = new Set(rows.map((row) => row.id));
    const clientIds = new Set(rows.map((row) => row.clientId));
    check(ids.size === rows.length, `${label}: repeated "id"`);
    check(clientIds.size === rows.length, `${label}: repeated "clientId"`);
    return ids;
  };
  const categoryIds = unique(categories, "categories");
  const habitIds = unique(habits, "habits");
  unique(logs, "logs");
  habits.forEach((habit, index) =>
    check(
      habit.categoryId === undefined || categoryIds.has(habit.categoryId),
      `habits[${index}]: unknown "categoryId"`
    )
  );
  logs.forEach((log, index) =>
    check(habitIds.has(log.habitId), `logs[${index}]: unknown "habitId"`)
  );
};

/**
 * Validates a backup file in full before anything is written.
 * @param text - content of the chosen file
 * @returns the data, or why the file was refused
 */
export const parseBackup = (text: string): ParseBackupResult => {
  let json: unknown;
  try {
    json = JSON.parse(text);
  } catch {
    return { ok: false, error: { code: "notJson" } };
  }
  if (typeof json !== "object" || json === null || Array.isArray(json)) {
    return { ok: false, error: { code: "notBackup" } };
  }
  const root = json as JsonRecord;
  if (root.app !== BACKUP_APP) return { ok: false, error: { code: "notBackup" } };
  if (root.version !== BACKUP_VERSION) {
    return { ok: false, error: { code: "version", detail: String(root.version) } };
  }
  try {
    const data: BackupData = {
      categories: expectArray(root.categories, "categories").map(parseCategoryItem),
      habits: expectArray(root.habits, "habits").map(parseHabitItem),
      logs: expectArray(root.logs, "logs").map(parseLogItem),
    };
    checkConsistency(data);
    return { ok: true, data };
  } catch (error) {
    return {
      ok: false,
      error: { code: "shape", detail: error instanceof Error ? error.message : undefined },
    };
  }
};
