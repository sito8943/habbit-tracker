import { describe, expect, it, vi } from "vitest";
import { HttpClient } from "@sito/app-core";
import { ApiValidationError } from "@/shared/lib/api";
import { jsonResponse } from "@/test/http";
import type { Category } from "@/features/categories/models";
import { CategoriesClient } from "./CategoriesClient";

const categoryRow = (id: number, extra: Record<string, unknown> = {}) => ({
  id,
  clientId: `c-${id}`,
  name: `Category ${id}`,
  color: "#3498db",
  createdAt: "2026-01-01T00:00:00.000000Z",
  updatedAt: "2026-01-01T00:00:00.000000Z",
  ...extra,
});

const pageBody = (items: unknown[], page: number, totalPages: number) => ({
  items,
  page,
  size: 2,
  totalItems: 3,
  totalPages,
});

const createClient = (fetchFn: typeof fetch) =>
  new CategoriesClient(new HttpClient({ baseUrl: "http://api.test", fetchFn }));

describe("CategoriesClient", () => {
  it("fetches every page and drops soft-deleted categories", async () => {
    const fetchFn = vi
      .fn<typeof fetch>()
      .mockResolvedValueOnce(jsonResponse(200, pageBody([categoryRow(1), categoryRow(2)], 0, 2)))
      .mockResolvedValueOnce(
        jsonResponse(
          200,
          pageBody([categoryRow(3, { deletedAt: "2026-02-01T00:00:00.000000Z" })], 1, 2)
        )
      );

    const categories = await createClient(fetchFn).listCategories();

    expect(categories.map((category) => category.id)).toEqual([1, 2]);
    expect(String(fetchFn.mock.calls[0][0])).toBe("http://api.test/categories?page=0&size=500");
    expect(String(fetchFn.mock.calls[1][0])).toBe("http://api.test/categories?page=1&size=500");
  });

  it("maps icon and prefabKey and keeps them undefined when null", async () => {
    const fetchFn = vi
      .fn<typeof fetch>()
      .mockResolvedValue(
        jsonResponse(
          200,
          pageBody(
            [
              categoryRow(1, { icon: "dumbbell", prefabKey: "fitness" }),
              categoryRow(2, { icon: null, prefabKey: null }),
            ],
            0,
            1
          )
        )
      );

    const [first, second] = await createClient(fetchFn).listCategories();

    expect(first).toMatchObject({ icon: "dumbbell", prefabKey: "fitness" });
    expect(second.icon).toBeUndefined();
    expect(second.prefabKey).toBeUndefined();
  });

  it("rejects a response with a missing field", async () => {
    const fetchFn = vi
      .fn<typeof fetch>()
      .mockResolvedValue(jsonResponse(200, pageBody([categoryRow(1, { name: undefined })], 0, 1)));

    await expect(createClient(fetchFn).listCategories()).rejects.toBeInstanceOf(ApiValidationError);
  });

  it("creates a category with POST /categories/batch and returns its id", async () => {
    const fetchFn = vi.fn<typeof fetch>().mockResolvedValue(jsonResponse(200, [42]));

    const id = await createClient(fetchFn).createCategory({
      name: "  Salud ",
      color: "#e74c3c",
      icon: "heart-pulse",
      prefabKey: "health",
    });

    expect(id).toBe(42);
    const [url, init] = fetchFn.mock.calls[0];
    expect(String(url)).toBe("http://api.test/categories/batch");
    expect(init?.method).toBe("POST");
    expect(JSON.parse(String(init?.body))).toEqual([
      {
        clientId: expect.stringMatching(/^[0-9a-f-]{36}$/),
        name: "Salud",
        color: "#e74c3c",
        icon: "heart-pulse",
        prefabKey: "health",
      },
    ]);
  });

  it("drops a prefab key that does not match the name", async () => {
    const fetchFn = vi.fn<typeof fetch>().mockResolvedValue(jsonResponse(200, [1]));

    await createClient(fetchFn).createCategory({
      name: "Gym",
      color: "#e74c3c",
      prefabKey: "health",
    });

    expect(JSON.parse(String(fetchFn.mock.calls[0][1]?.body))[0]).not.toHaveProperty("prefabKey");
  });

  it.each([
    ["a blank name", { name: "   ", color: "#e74c3c" }],
    ["a name over 60 characters", { name: "x".repeat(61), color: "#e74c3c" }],
    ["a bad color", { name: "Gym", color: "red" }],
  ])("refuses to send %s", async (_label, input) => {
    const fetchFn = vi.fn<typeof fetch>();

    await expect(createClient(fetchFn).createCategory(input)).rejects.toThrow("Invalid category");
    expect(fetchFn).not.toHaveBeenCalled();
  });

  it("replaces the row with PATCH, keeping the icon and unknown fields", async () => {
    const fetchFn = vi.fn<typeof fetch>().mockResolvedValue(jsonResponse(200, [categoryRow(5)]));
    const category = {
      ...categoryRow(5, { icon: "dumbbell", prefabKey: "fitness", extra: "keep me" }),
    } as unknown as Category;

    await createClient(fetchFn).updateCategory({
      category,
      baseUpdatedAt: category.updatedAt,
      fields: { name: "Gym", color: "#2ecc71" },
    });

    const [url, init] = fetchFn.mock.calls[0];
    expect(String(url)).toBe("http://api.test/categories/batch");
    expect(init?.method).toBe("PATCH");
    const [sent] = JSON.parse(String(init?.body));
    expect(sent).toEqual({
      id: 5,
      clientId: "c-5",
      name: "Gym",
      color: "#2ecc71",
      icon: "dumbbell",
      prefabKey: null,
      extra: "keep me",
      baseUpdatedAt: category.updatedAt,
    });
  });

  it("keeps the prefab key while the name still matches it in either language", async () => {
    const fetchFn = vi.fn<typeof fetch>().mockResolvedValue(jsonResponse(200, [categoryRow(5)]));
    const category = categoryRow(5, { name: "Salud", prefabKey: "health" }) as unknown as Category;

    await createClient(fetchFn).updateCategory({
      category,
      baseUpdatedAt: category.updatedAt,
      fields: { name: "Health", color: "#e74c3c" },
    });

    expect(JSON.parse(String(fetchFn.mock.calls[0][1]?.body))[0]).toMatchObject({
      name: "Health",
      prefabKey: "health",
    });
  });

  it("deletes with DELETE /categories and the ids", async () => {
    const fetchFn = vi.fn<typeof fetch>().mockResolvedValue(new Response(null, { status: 204 }));

    await createClient(fetchFn).deleteCategories([3, 4]);

    const [url, init] = fetchFn.mock.calls[0];
    expect(String(url)).toBe("http://api.test/categories");
    expect(init?.method).toBe("DELETE");
    expect(JSON.parse(String(init?.body))).toEqual([3, 4]);
  });
});
