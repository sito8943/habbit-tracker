import { ApiManager } from "@/shared/lib/api";
import type { Category } from "@/features/categories/models";
import { HabitFrequency, HabitKind, type Habit, type LogEntry } from "@/features/habits/models";
import { jsonResponse, makeJwt } from "./http";

type HabitSeed = Pick<Habit, "id" | "name" | "color"> & Partial<Habit>;
type CategorySeed = Pick<Category, "id" | "name" | "color"> & Partial<Category>;
type LogSeed = Pick<LogEntry, "id" | "habitId" | "logDate"> & Partial<LogEntry>;

export type MockApiSeed = {
  categories?: CategorySeed[];
  habits?: HabitSeed[];
  logs?: LogSeed[];
  /** Page size forced on GET responses (tests pagination) */
  pageSize?: number;
};

export type MockApiRequest = {
  method: string;
  path: string;
  query: URLSearchParams;
  body: unknown;
  authorization: string | null;
};

export type MockApi = {
  apiManager: ApiManager;
  fetchFn: ReturnType<typeof vi.fn<typeof fetch>>;
  /** Every request the app made, in order */
  requests: MockApiRequest[];
  /** In-memory server state, soft-deleted rows included */
  state: { categories: Category[]; habits: Habit[]; logs: LogEntry[] };
};

const TIMESTAMP = "2026-01-01T00:00:00.000000Z";
const asArray = (value: unknown): Record<string, unknown>[] =>
  Array.isArray(value) ? (value as Record<string, unknown>[]) : [];

/** The server's rules: name 1-60, color #RRGGBB, prefabKey max 40 */
const isValidCategory = (row: Record<string, unknown>): boolean =>
  typeof row.name === "string" &&
  row.name.length >= 1 &&
  row.name.length <= 60 &&
  typeof row.color === "string" &&
  /^#[0-9a-fA-F]{6}$/.test(row.color) &&
  (row.prefabKey == null || (typeof row.prefabKey === "string" && row.prefabKey.length <= 40));

const toHabit = (seed: HabitSeed): Habit => ({
  clientId: `habit-${seed.id}`,
  kind: HabitKind.Build,
  frequency: HabitFrequency.Daily,
  frequencyValue: 0,
  startDate: "2026-01-01",
  createdAt: TIMESTAMP,
  updatedAt: TIMESTAMP,
  ...seed,
});

const toCategory = (seed: CategorySeed): Category => ({
  clientId: `category-${seed.id}`,
  createdAt: TIMESTAMP,
  updatedAt: TIMESTAMP,
  ...seed,
});

const toLog = (seed: LogSeed): LogEntry => ({
  clientId: `log-${seed.id}`,
  createdAt: TIMESTAMP,
  updatedAt: TIMESTAMP,
  ...seed,
});

/**
 * ApiManager backed by an in-memory fake of servers/habits (GET pages, POST/PATCH batch,
 * DELETE soft delete; deleting a category clears it from its habits), signed in with a long-lived token.
 * @param seed - rows the "server" starts with
 * @returns the manager plus handles to inspect requests and state
 */
export const createMockApi = (seed: MockApiSeed = {}): MockApi => {
  const state = {
    categories: (seed.categories ?? []).map(toCategory),
    habits: (seed.habits ?? []).map(toHabit),
    logs: (seed.logs ?? []).map(toLog),
  };
  const requests: MockApiRequest[] = [];
  let nextId = 1000;
  const now = () => new Date().toISOString();

  const page = (rows: unknown[], query: URLSearchParams) => {
    const size = seed.pageSize ?? Number(query.get("size") ?? 500);
    const index = Number(query.get("page") ?? 0);
    return jsonResponse(200, {
      items: rows.slice(index * size, (index + 1) * size),
      page: index,
      size,
      totalItems: rows.length,
      totalPages: Math.max(1, Math.ceil(rows.length / size)),
    });
  };

  /**
   * The server's optimistic concurrency rule for PATCH batches: an item with `baseUpdatedAt`
   * conflicts when its stored row is soft-deleted or has another updatedAt
   * @returns the 409 response (nothing is written), or null when every item may be written
   */
  const findConflict = (
    stored: { id: number; updatedAt: string; deletedAt?: string }[],
    rows: Record<string, unknown>[]
  ): Response | null => {
    const conflicts = rows.flatMap((row) => {
      const current = stored.find((item) => item.id === row.id);
      if (!current || typeof row.baseUpdatedAt !== "string") return [];
      const stale = current.deletedAt !== undefined || current.updatedAt !== row.baseUpdatedAt;
      return stale ? [current] : [];
    });
    return conflicts.length > 0 ? jsonResponse(409, { message: "Conflict", conflicts }) : null;
  };

  const handle = (request: MockApiRequest): Response => {
    const { method, path, query, body } = request;

    if (method === "GET" && path === "/habits") return page(state.habits, query);
    if (method === "GET" && path === "/logs") return page(state.logs, query);
    if (method === "GET" && path === "/categories") return page(state.categories, query);

    if (method === "POST" && path === "/categories/batch") {
      const rows = asArray(body);
      if (rows.some((row) => !isValidCategory(row))) {
        return jsonResponse(400, { message: "Invalid category" });
      }
      const ids = rows.map((row) => {
        const known = state.categories.find((category) => category.clientId === row.clientId);
        if (known) return known.id;
        const id = nextId++;
        state.categories.push({
          ...(row as unknown as Category),
          id,
          createdAt: now(),
          updatedAt: now(),
        });
        return id;
      });
      return jsonResponse(200, ids);
    }

    if (method === "PATCH" && path === "/categories/batch") {
      const rows = asArray(body);
      if (rows.some((row) => !isValidCategory(row))) {
        return jsonResponse(400, { message: "Invalid category" });
      }
      const conflict = findConflict(state.categories, rows);
      if (conflict) return conflict;
      const updated = rows.map((row) => {
        const index = state.categories.findIndex((category) => category.id === row.id);
        if (index < 0) return null;
        const known = state.categories[index];
        // The row is replaced: fields the body leaves out (or sends as null) are cleared
        const fields = { ...row };
        delete fields.baseUpdatedAt;
        const replaced = {
          ...(fields as unknown as Category),
          clientId: known.clientId,
          createdAt: known.createdAt,
          deletedAt: known.deletedAt,
          updatedAt: now(),
        };
        if ((replaced.prefabKey as unknown) === null) delete replaced.prefabKey;
        if ((replaced.icon as unknown) === null) delete replaced.icon;
        state.categories[index] = replaced;
        return replaced;
      });
      if (updated.includes(null)) return jsonResponse(404, { message: "Unknown category id" });
      return jsonResponse(200, updated);
    }

    if (method === "DELETE" && path === "/categories") {
      const ids = Array.isArray(body) ? (body as number[]) : [];
      const stamp = now();
      state.categories.forEach((category) => {
        if (ids.includes(category.id)) category.deletedAt = stamp;
      });
      state.habits.forEach((habit) => {
        if (habit.categoryId !== undefined && ids.includes(habit.categoryId)) {
          delete habit.categoryId;
          habit.updatedAt = stamp;
        }
      });
      return new Response(null, { status: 204 });
    }

    if (method === "POST" && path === "/habits/batch") {
      const ids = asArray(body).map((row) => {
        const known = state.habits.find((habit) => habit.clientId === row.clientId);
        if (known) return known.id;
        const id = nextId++;
        state.habits.push({
          ...(row as unknown as Habit),
          id,
          createdAt: now(),
          updatedAt: now(),
        });
        return id;
      });
      return jsonResponse(200, ids);
    }

    if (method === "PATCH" && path === "/habits/batch") {
      const conflict = findConflict(state.habits, asArray(body));
      if (conflict) return conflict;
      const rows = asArray(body).map((row) => {
        const index = state.habits.findIndex((habit) => habit.id === row.id);
        if (index < 0) return null;
        const known = state.habits[index];
        // The row is replaced: fields the body leaves out are cleared; clientId and
        // server timestamps are kept
        const fields = { ...row };
        delete fields.baseUpdatedAt;
        const replaced = {
          ...(fields as unknown as Habit),
          clientId: known.clientId,
          createdAt: known.createdAt,
          deletedAt: known.deletedAt,
          updatedAt: now(),
        };
        if ((replaced.icon as unknown) === null) delete replaced.icon;
        state.habits[index] = replaced;
        return replaced;
      });
      if (rows.includes(null)) return jsonResponse(404, { message: "Unknown habit id" });
      return jsonResponse(200, rows);
    }

    if (method === "POST" && path === "/logs/batch") {
      const ids = asArray(body).map((row) => {
        const existing = state.logs.find(
          (log) => log.habitId === row.habitId && log.logDate === row.logDate
        );
        if (existing) {
          delete existing.deletedAt;
          existing.updatedAt = now();
          return existing.id;
        }
        const id = nextId++;
        state.logs.push({
          ...(row as unknown as LogEntry),
          id,
          createdAt: now(),
          updatedAt: now(),
        });
        return id;
      });
      return jsonResponse(200, ids);
    }

    if (method === "PATCH" && path.endsWith("/restore")) {
      const ids = Array.isArray(body) ? (body as number[]) : [];
      const rows = path.startsWith("/habits")
        ? state.habits
        : path.startsWith("/categories")
          ? state.categories
          : state.logs;
      rows.forEach((row) => {
        if (ids.includes(row.id)) delete row.deletedAt;
      });
      return new Response(null, { status: 204 });
    }

    if (method === "DELETE" && (path === "/habits" || path === "/logs")) {
      const ids = Array.isArray(body) ? (body as number[]) : [];
      const stamp = now();
      if (path === "/habits") {
        state.habits.forEach((habit) => {
          if (ids.includes(habit.id)) habit.deletedAt = stamp;
        });
        state.logs.forEach((log) => {
          if (ids.includes(log.habitId)) log.deletedAt = stamp;
        });
      } else {
        // Unmarking a day that is already gone (deleted on another device) is a 404
        const gone = ids.some((id) => {
          const log = state.logs.find((item) => item.id === id);
          return !log || log.deletedAt !== undefined;
        });
        if (gone) return jsonResponse(404, { message: "Unknown log id" });
        state.logs.forEach((log) => {
          if (ids.includes(log.id)) log.deletedAt = stamp;
        });
      }
      return new Response(null, { status: 204 });
    }

    return jsonResponse(404, { message: `Unhandled ${method} ${path}` });
  };

  const fetchFn = vi.fn<typeof fetch>(async (input, init) => {
    const url = new URL(String(input));
    const headers = new Headers(init?.headers);
    const request: MockApiRequest = {
      method: init?.method ?? "GET",
      path: url.pathname,
      query: url.searchParams,
      body: typeof init?.body === "string" ? (JSON.parse(init.body) as unknown) : undefined,
      authorization: headers.get("Authorization"),
    };
    requests.push(request);
    return handle(request);
  });

  const apiManager = new ApiManager({ fetchFn });
  apiManager.session.start({
    accessToken: makeJwt(Math.floor(Date.now() / 1000) + 3600),
    refreshToken: null,
    accessTokenExpiresAt: Date.now() + 3_600_000,
    remember: false,
  });

  return { apiManager, fetchFn, requests, state };
};
