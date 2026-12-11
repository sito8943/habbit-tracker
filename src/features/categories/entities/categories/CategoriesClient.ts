import type { HttpClient } from "@sito/app-core";
import { fetchAllPages, parseIdList, toSyncConflictError } from "@/shared/lib/api";
import type { Category } from "@/features/categories/models";
import { CATEGORIES_BATCH_PATH, CATEGORIES_PATH } from "./constants";
import type { CategoriesClientContract, CreateCategoryInput, UpdateCategoryInput } from "./types";
import {
  buildCreateCategoryPayload,
  buildUpdateCategoryPayload,
  isLiveCategory,
  parseCategory,
} from "./utils";

export class CategoriesClient implements CategoriesClientContract {
  private readonly http: HttpClient;

  constructor(http: HttpClient) {
    this.http = http;
  }

  async listCategories(): Promise<Category[]> {
    const categories = await fetchAllPages(this.http, {
      path: CATEGORIES_PATH,
      parseItem: parseCategory,
    });
    return categories.filter(isLiveCategory);
  }

  async createCategory(input: CreateCategoryInput): Promise<number> {
    const body = [buildCreateCategoryPayload(input, crypto.randomUUID())];
    const ids = parseIdList(await this.http.post<unknown>(CATEGORIES_BATCH_PATH, body), "category");
    const [id] = ids;
    if (id === undefined) throw new Error("The server did not return the new category id");
    return id;
  }

  async updateCategory(input: UpdateCategoryInput): Promise<void> {
    try {
      await this.http.patch<unknown>(CATEGORIES_BATCH_PATH, [buildUpdateCategoryPayload(input)]);
    } catch (error) {
      // 409: the category changed or was deleted on another device
      throw toSyncConflictError(error);
    }
  }

  async deleteCategories(ids: number[]): Promise<void> {
    await this.http.delete<void>(CATEGORIES_PATH, ids);
  }
}
