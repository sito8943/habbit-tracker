import type { GuestStore } from "@/features/habits/entities/guest";
import type { BackupData } from "@/features/backup/models/types";
import { mergeGuestData } from "@/features/backup/utils/merge";
import type { BackupClientContract } from "./types";

/** Imports into the browser storage in a single write: it all lands or none of it */
export class GuestBackupClient implements BackupClientContract {
  private readonly store: GuestStore;

  constructor(store: GuestStore) {
    this.store = store;
  }

  importBackup(data: BackupData): Promise<void> {
    try {
      const now = new Date().toISOString();
      this.store.update((current) => ({
        data: mergeGuestData(current, data, now),
        result: undefined,
      }));
      return Promise.resolve();
    } catch (error) {
      return Promise.reject(error instanceof Error ? error : new Error("Could not save"));
    }
  }
}
