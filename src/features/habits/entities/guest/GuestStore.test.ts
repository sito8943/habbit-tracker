import { describe, expect, it } from "vitest";
import { GUEST_DATA_STORAGE_KEY } from "./constants";
import { GuestStore } from "./GuestStore";
import type { GuestStorage } from "./types";

const memoryStorage = (initial?: string): GuestStorage => {
  const items = new Map<string, string>();
  if (initial !== undefined) items.set(GUEST_DATA_STORAGE_KEY, initial);
  return {
    getItem: (key) => items.get(key) ?? null,
    setItem: (key, value) => void items.set(key, value),
  };
};

describe("GuestStore", () => {
  it("starts empty when nothing is stored", () => {
    expect(new GuestStore(memoryStorage()).read()).toEqual({
      categories: [],
      habits: [],
      logs: [],
      nextId: 1,
    });
  });

  it("starts empty when the stored JSON is broken", () => {
    expect(new GuestStore(memoryStorage("{not json")).read().habits).toEqual([]);
  });

  it("drops invalid rows and keeps nextId above every id", () => {
    const log = {
      id: 9,
      clientId: "c",
      habitId: 1,
      logDate: "2026-12-01",
      createdAt: "x",
      updatedAt: "x",
    };
    const stored = JSON.stringify({ habits: [{ id: "bad" }], logs: [log], nextId: 2 });
    const data = new GuestStore(memoryStorage(stored)).read();
    expect(data.habits).toEqual([]);
    expect(data.logs).toEqual([log]);
    expect(data.nextId).toBe(10);
  });

  it("saves changes", () => {
    const storage = memoryStorage();
    const store = new GuestStore(storage);
    const result = store.update((data) => ({ data: { ...data, nextId: 5 }, result: "ok" }));
    expect(result).toBe("ok");
    expect(new GuestStore(storage).read().nextId).toBe(5);
  });
});
