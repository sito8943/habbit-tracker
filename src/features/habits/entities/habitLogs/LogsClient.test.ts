import { describe, expect, it, vi } from "vitest";
import { ApiValidationError } from "@/shared/lib/api";
import { HttpClient } from "@sito/app-core";
import { jsonResponse } from "@/test/http";
import { LogsClient } from "./LogsClient";
import { filterLogsByRange, findLogId, parseLog } from "./utils";

const logRow = (id: number, extra: Record<string, unknown> = {}) => ({
  id,
  clientId: `c-${id}`,
  habitId: 1,
  logDate: "2026-03-06",
  createdAt: "2026-03-06T10:00:00.000000Z",
  updatedAt: "2026-03-06T10:00:00.000000Z",
  ...extra,
});

const pageBody = (items: unknown[], page = 0, totalPages = 1) => ({
  items,
  page,
  size: 500,
  totalItems: items.length,
  totalPages,
});

const createClient = (fetchFn: typeof fetch) =>
  new LogsClient(new HttpClient({ baseUrl: "http://api.test", fetchFn }));

describe("LogsClient", () => {
  it("fetches every page and drops soft-deleted logs", async () => {
    const fetchFn = vi
      .fn<typeof fetch>()
      .mockResolvedValueOnce(jsonResponse(200, pageBody([logRow(1)], 0, 2)))
      .mockResolvedValueOnce(
        jsonResponse(
          200,
          pageBody([logRow(2, { deletedAt: "2026-03-07T00:00:00.000000Z" }), logRow(3)], 1, 2)
        )
      );

    const logs = await createClient(fetchFn).listLogs();

    expect(logs.map((log) => log.id)).toEqual([1, 3]);
    expect(fetchFn).toHaveBeenCalledTimes(2);
  });

  it("rejects malformed logs", async () => {
    const fetchFn = vi
      .fn<typeof fetch>()
      .mockResolvedValue(jsonResponse(200, pageBody([logRow(1, { logDate: 20260306 })])));

    await expect(createClient(fetchFn).listLogs()).rejects.toBeInstanceOf(ApiValidationError);
  });

  it("toggle creates the log with POST /logs/batch when the day is not done", async () => {
    const fetchFn = vi.fn<typeof fetch>().mockResolvedValue(jsonResponse(200, [77]));

    const result = await createClient(fetchFn).toggleLog({ habitId: 1, date: "2026-03-06" });

    expect(result).toBe(77);
    const [url, init] = fetchFn.mock.calls[0];
    expect(String(url)).toBe("http://api.test/logs/batch");
    expect(init?.method).toBe("POST");
    expect(JSON.parse(String(init?.body))).toEqual([
      { clientId: expect.any(String), habitId: 1, logDate: "2026-03-06" },
    ]);
  });

  it("uses a new clientId on every mark so a deleted log is restored", async () => {
    const fetchFn = vi.fn<typeof fetch>().mockImplementation(async () => jsonResponse(200, [1]));
    const client = createClient(fetchFn);

    await client.createLog(1, "2026-03-06");
    await client.createLog(1, "2026-03-06");

    const [first, second] = fetchFn.mock.calls.map(([, init]) => {
      const rows = JSON.parse(String(init?.body)) as { clientId: string }[];
      return rows[0].clientId;
    });
    expect(first).not.toBe(second);
  });

  it("toggle deletes the known log with DELETE /logs", async () => {
    const fetchFn = vi.fn<typeof fetch>().mockResolvedValue(new Response(null, { status: 204 }));

    const result = await createClient(fetchFn).toggleLog({
      habitId: 1,
      date: "2026-03-06",
      existingLogId: 9,
    });

    expect(result).toBeNull();
    const [url, init] = fetchFn.mock.calls[0];
    expect(String(url)).toBe("http://api.test/logs");
    expect(init?.method).toBe("DELETE");
    expect(JSON.parse(String(init?.body))).toEqual([9]);
  });
});

describe("log utils", () => {
  const logs = [
    parseLog(logRow(1, { logDate: "2026-03-01" })),
    parseLog(logRow(2, { logDate: "2026-03-15" })),
    parseLog(logRow(3, { logDate: "2026-04-01", habitId: 2 })),
  ];

  it("filters logs by an inclusive day range", () => {
    expect(filterLogsByRange(logs, "2026-03-01", "2026-03-31").map((log) => log.id)).toEqual([
      1, 2,
    ]);
    expect(filterLogsByRange(logs, "2026-03-02", "2026-03-14")).toEqual([]);
  });

  it("finds the log id for a habit and day", () => {
    expect(findLogId(logs, 1, "2026-03-15")).toBe(2);
    expect(findLogId(logs, 2, "2026-03-15")).toBeUndefined();
  });
});

describe("LogsClient unmark of a missing log", () => {
  it("treats a 404 on DELETE as already unmarked", async () => {
    const fetchFn = vi
      .fn<typeof fetch>()
      .mockResolvedValue(jsonResponse(404, { message: "Unknown log id" }));

    await expect(
      createClient(fetchFn).toggleLog({ habitId: 1, date: "2026-03-06", existingLogId: 9 })
    ).resolves.toBeNull();
  });

  it("still fails on other errors", async () => {
    const fetchFn = vi.fn<typeof fetch>().mockResolvedValue(jsonResponse(500, { message: "Boom" }));

    await expect(
      createClient(fetchFn).toggleLog({ habitId: 1, date: "2026-03-06", existingLogId: 9 })
    ).rejects.toThrow();
  });
});
