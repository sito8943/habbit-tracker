import { beforeEach, describe, expect, it } from "vitest";
import { GuestStore } from "@/features/habits/entities/guest";
import { GuestLogsClient } from "./GuestLogsClient";

describe("GuestLogsClient", () => {
  beforeEach(() => localStorage.clear());

  it("toggles a day on and off", async () => {
    const client = new GuestLogsClient(new GuestStore(localStorage));

    const id = await client.toggleLog({ habitId: 1, date: "2026-12-03" });
    expect(id).not.toBeNull();
    expect(await client.listLogs()).toHaveLength(1);

    const result = await client.toggleLog({
      habitId: 1,
      date: "2026-12-03",
      existingLogId: id ?? undefined,
    });
    expect(result).toBeNull();
    expect(await client.listLogs()).toEqual([]);
  });

  it("does not duplicate a day already marked", async () => {
    const client = new GuestLogsClient(new GuestStore(localStorage));
    const first = await client.createLog(1, "2026-12-03");
    const again = await client.createLog(1, "2026-12-03");
    expect(again).toBe(first);
    expect(await client.listLogs()).toHaveLength(1);
  });
});
