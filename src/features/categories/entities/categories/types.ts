import type { Category } from "@/features/categories/models";

/** What the new/edit category dialog (or a suggestion) can set */
export type CategoryFields = {
  /** Trimmed, 1-60 characters */
  name: string;
  /** `#RRGGBB` */
  color: string;
  /** Font Awesome icon name; no picker yet, only passed through (suggestions carry one) */
  icon?: string;
  /** `CategoryPrefab.key` of a suggestion; dropped when the name no longer matches it */
  prefabKey?: string;
};

export type CreateCategoryInput = CategoryFields;

/** The category as the server has it plus the new name and color (the server replaces the row) */
export type UpdateCategoryInput = {
  category: Category;
  fields: Pick<CategoryFields, "name" | "color">;
  /** `updatedAt` of the row the form was opened with (not the live one); sent as `baseUpdatedAt` */
  baseUpdatedAt: string;
};

/** Create body of POST /categories/batch (server fields excluded) */
export type CategoryCreatePayload = Omit<Category, "id" | "createdAt" | "updatedAt" | "deletedAt">;

/** Item of PATCH /categories/batch: every field of the row except the server timestamps */
export type CategoryUpdatePayload = Omit<
  Category,
  "createdAt" | "updatedAt" | "deletedAt" | "prefabKey"
> & {
  /** null clears it (the server replaces the whole row) */
  prefabKey?: string | null;
  /** `updatedAt` of the row the form was opened with; the server answers 409 when it changed since */
  baseUpdatedAt: string;
};

export interface CategoriesClientContract {
  /** Live categories (soft-deleted rows are dropped) */
  listCategories: () => Promise<Category[]>;
  /** @returns the server id of the new category */
  createCategory: (input: CreateCategoryInput) => Promise<number>;
  updateCategory: (input: UpdateCategoryInput) => Promise<void>;
  /** Their habits stay, without a category */
  deleteCategories: (ids: number[]) => Promise<void>;
}
