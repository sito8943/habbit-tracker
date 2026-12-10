import type { LogEntry } from "@/features/habits/models";
import type { GuestStore } from "@/features/habits/entities/guest";
import type { LogsClientContract, ToggleLogInput } from "./types";

/**
 * Logs for guest mode, kept in browser storage instead of servers/habits
 */
export class GuestLogsClient implements LogsClientContract {
  private readonly store: GuestStore;

  constructor(store: GuestStore) {
    this.store = store;
  }

  listLogs(): Promise<LogEntry[]> {
    return Promise.resolve(this.store.read().logs);
  }

  createLog(habitId: number, date: string): Promise<number> {
    const id = this.store.update((data) => {
      const existing = data.logs.find((log) => log.habitId === habitId && log.logDate === date);
      if (existing) return { data, result: existing.id };
      const now = new Date().toISOString();
      const log: LogEntry = {
        id: data.nextId,
        clientId: crypto.randomUUID(),
        habitId,
        logDate: date,
        createdAt: now,
        updatedAt: now,
      };
      return {
        data: { ...data, logs: [...data.logs, log], nextId: data.nextId + 1 },
        result: log.id,
      };
    });
    return Promise.resolve(id);
  }

  deleteLogs(ids: number[]): Promise<void> {
    const removed = new Set(ids);
    this.store.update((data) => ({
      data: { ...data, logs: data.logs.filter((log) => !removed.has(log.id)) },
      result: undefined,
    }));
    return Promise.resolve();
  }

  async toggleLog({ habitId, date, existingLogId }: ToggleLogInput): Promise<number | null> {
    if (existingLogId !== undefined) {
      await this.deleteLogs([existingLogId]);
      return null;
    }
    return this.createLog(habitId, date);
  }
}
