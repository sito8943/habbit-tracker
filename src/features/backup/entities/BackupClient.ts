import type { HttpClient } from "@sito/app-core";
import { fetchAllPages, parseIdList } from "@/shared/lib/api";
import { parseCategory } from "@/features/categories/entities/categories/utils";
import {
  CATEGORIES_BATCH_PATH,
  CATEGORIES_PATH,
} from "@/features/categories/entities/categories/constants";
import { parseHabit } from "@/features/habits/entities/habits/utils";
import { HABITS_BATCH_PATH, HABITS_PATH } from "@/features/habits/entities/habits/constants";
import { parseLog } from "@/features/habits/entities/habitLogs/utils";
import { LOGS_BATCH_PATH, LOGS_PATH } from "@/features/habits/entities/habitLogs/constants";
import type { BackupData } from "@/features/backup/models/types";
import { IMPORT_BATCH_SIZE } from "./constants";
import type { BackupClientContract, BackupProgress } from "./types";

type Row = { id: number; clientId: string };
type Existing = Row & { deletedAt?: string };

type UpsertOptions<B extends Row, E extends Existing> = {
  rows: B[];
  existing: E[];
  path: string;
  batchPath: string;
  /** Create body of a row (server fields excluded) */
  toCreate: (row: B) => object;
  /** PATCH body of a row that the server already has, under its server id */
  toUpdate: (row: B, serverId: number) => object;
};

const withoutId = (row: Row): object =>
  Object.fromEntries(Object.entries(row).filter(([key]) => key !== "id"));

const chunks = <T>(items: T[]): T[][] => {
  const result: T[][] = [];
  for (let start = 0; start < items.length; start += IMPORT_BATCH_SIZE) {
    result.push(items.slice(start, start + IMPORT_BATCH_SIZE));
  }
  return result;
};

/** Imports through the batch endpoints of servers/habits (docs/sync-api.md) */
export class BackupClient implements BackupClientContract {
  private readonly http: HttpClient;

  constructor(http: HttpClient) {
    this.http = http;
  }

  /**
   * Restores (when deleted), updates or creates each row, matching by `clientId`.
   * @returns file id -> server id of every row
   */
  private async upsert<B extends Row, E extends Existing>({
    rows,
    existing,
    path,
    batchPath,
    toCreate,
    toUpdate,
  }: UpsertOptions<B, E>): Promise<Map<number, number>> {
    const known = new Map(existing.map((row) => [row.clientId, row]));
    const serverIds = new Map<number, number>();
    const restore: number[] = [];
    const updates: object[] = [];
    const creates: B[] = [];

    for (const row of rows) {
      const match = known.get(row.clientId);
      if (!match) {
        creates.push(row);
        continue;
      }
      serverIds.set(row.id, match.id);
      if (match.deletedAt !== undefined) restore.push(match.id);
      updates.push(toUpdate(row, match.id));
    }

    for (const ids of chunks(restore)) await this.http.patch<unknown>(`${path}/restore`, ids);
    for (const batch of chunks(updates)) await this.http.patch<unknown>(batchPath, batch);
    for (const batch of chunks(creates)) {
      const ids = parseIdList(
        await this.http.post<unknown>(batchPath, batch.map(toCreate)),
        "imported"
      );
      if (ids.length !== batch.length) throw new Error("The server returned a wrong number of ids");
      batch.forEach((row, index) => serverIds.set(row.id, ids[index]));
    }
    return serverIds;
  }

  async importBackup(
    data: BackupData,
    onProgress: (progress: BackupProgress) => void = () => {}
  ): Promise<void> {
    onProgress({ phase: "existing", count: 0 });
    const [categories, habits, logs] = await Promise.all([
      fetchAllPages(this.http, { path: CATEGORIES_PATH, parseItem: parseCategory }),
      fetchAllPages(this.http, { path: HABITS_PATH, parseItem: parseHabit }),
      fetchAllPages(this.http, { path: LOGS_PATH, parseItem: parseLog }),
    ]);

    onProgress({ phase: "categories", count: data.categories.length });
    const categoryIds = await this.upsert({
      rows: data.categories,
      existing: categories,
      path: CATEGORIES_PATH,
      batchPath: CATEGORIES_BATCH_PATH,
      toCreate: (row) => withoutId(row),
      toUpdate: ({ prefabKey, icon, ...row }, serverId) => ({
        ...row,
        id: serverId,
        icon: icon ?? null,
        prefabKey: prefabKey ?? null,
      }),
    });

    onProgress({ phase: "habits", count: data.habits.length });
    const habitIds = await this.upsert({
      rows: data.habits,
      existing: habits,
      path: HABITS_PATH,
      batchPath: HABITS_BATCH_PATH,
      toCreate: ({ categoryId, ...row }) => ({
        ...withoutId(row),
        categoryId: categoryId === undefined ? undefined : categoryIds.get(categoryId),
      }),
      // PATCH replaces the row: optional fields missing in the file are sent as null to clear them
      toUpdate: ({ categoryId, icon, goal, time, endDate, ...row }, serverId) => ({
        ...row,
        id: serverId,
        icon: icon ?? null,
        goal: goal ?? null,
        time: time ?? null,
        endDate: endDate ?? null,
        categoryId: categoryId === undefined ? null : (categoryIds.get(categoryId) ?? null),
      }),
    });

    onProgress({ phase: "logs", count: data.logs.length });
    // A day already marked stays as is. A deleted or new day is created with a fresh clientId:
    // the server restores the row of the same (habit, day) instead of inserting
    const marked = new Set(
      logs
        .filter((log) => log.deletedAt === undefined)
        .map((log) => `${log.habitId}|${log.logDate}`)
    );
    const creates: { clientId: string; habitId: number; logDate: string }[] = [];
    for (const log of data.logs) {
      const habitId = habitIds.get(log.habitId);
      if (habitId === undefined) continue;
      const key = `${habitId}|${log.logDate}`;
      if (marked.has(key)) continue;
      marked.add(key);
      creates.push({ clientId: crypto.randomUUID(), habitId, logDate: log.logDate });
    }
    for (const batch of chunks(creates)) await this.http.post<unknown>(LOGS_BATCH_PATH, batch);
  }
}
