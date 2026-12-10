import type { Category } from "@/features/categories/models";
import type { GuestStore } from "@/features/habits/entities/guest";
import type { CategoriesClientContract, CreateCategoryInput, UpdateCategoryInput } from "./types";
import { buildCreateCategoryPayload, buildUpdateCategoryPayload } from "./utils";

/**
 * Categories for guest mode, kept in browser storage instead of servers/habits
 */
export class GuestCategoriesClient implements CategoriesClientContract {
  private readonly store: GuestStore;

  constructor(store: GuestStore) {
    this.store = store;
  }

  listCategories(): Promise<Category[]> {
    return Promise.resolve(this.store.read().categories);
  }

  createCategory(input: CreateCategoryInput): Promise<number> {
    const id = this.store.update((data) => {
      const now = new Date().toISOString();
      const category: Category = {
        ...buildCreateCategoryPayload(input, crypto.randomUUID()),
        id: data.nextId,
        createdAt: now,
        updatedAt: now,
      };
      return {
        data: { ...data, categories: [...data.categories, category], nextId: data.nextId + 1 },
        result: category.id,
      };
    });
    return Promise.resolve(id);
  }

  updateCategory(input: UpdateCategoryInput): Promise<void> {
    const { prefabKey, ...payload } = buildUpdateCategoryPayload(input);
    this.store.update((data) => ({
      data: {
        ...data,
        categories: data.categories.map((category) =>
          category.id === payload.id
            ? {
                ...category,
                ...payload,
                prefabKey: prefabKey ?? undefined,
                updatedAt: new Date().toISOString(),
              }
            : category
        ),
      },
      result: undefined,
    }));
    return Promise.resolve();
  }

  deleteCategories(ids: number[]): Promise<void> {
    const removed = new Set(ids);
    const now = new Date().toISOString();
    // Like the server: the habits stay, without a category
    this.store.update((data) => ({
      data: {
        ...data,
        categories: data.categories.filter((category) => !removed.has(category.id)),
        habits: data.habits.map((habit) =>
          habit.categoryId !== undefined && removed.has(habit.categoryId)
            ? { ...habit, categoryId: undefined, updatedAt: now }
            : habit
        ),
      },
      result: undefined,
    }));
    return Promise.resolve();
  }
}
