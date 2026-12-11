import { isHttpError, type HttpClient } from "@sito/app-core";
import { fetchAllPages, parseIdList } from "@/shared/lib/api";
import type { LogEntry } from "@/features/habits/models";
import { LOGS_BATCH_PATH, LOGS_PATH } from "./constants";
import type { LogCreatePayload, LogsClientContract, ToggleLogInput } from "./types";
import { isLiveLog, parseLog } from "./utils";

export class LogsClient implements LogsClientContract {
  private readonly http: HttpClient;

  constructor(http: HttpClient) {
    this.http = http;
  }

  async listLogs(): Promise<LogEntry[]> {
    const logs = await fetchAllPages(this.http, { path: LOGS_PATH, parseItem: parseLog });
    return logs.filter(isLiveLog);
  }

  async createLog(habitId: number, date: string): Promise<number> {
    // A fresh clientId on every mark: replaying an old clientId would not restore a deleted row,
    // while a new one triggers the server's restore by (habitId, logDate)
    const payload: LogCreatePayload = { clientId: crypto.randomUUID(), habitId, logDate: date };
    const ids = parseIdList(await this.http.post<unknown>(LOGS_BATCH_PATH, [payload]), "log");
    const [id] = ids;
    if (id === undefined) throw new Error("The server did not return the log id");
    return id;
  }

  async deleteLogs(ids: number[]): Promise<void> {
    await this.http.delete<void>(LOGS_PATH, ids);
  }

  async toggleLog({ habitId, date, existingLogId }: ToggleLogInput): Promise<number | null> {
    if (existingLogId !== undefined) {
      try {
        await this.deleteLogs([existingLogId]);
      } catch (error) {
        // 404: the day was already unmarked elsewhere, which is what the user wanted
        if (!isHttpError(error, 404)) throw error;
      }
      return null;
    }
    return this.createLog(habitId, date);
  }
}
