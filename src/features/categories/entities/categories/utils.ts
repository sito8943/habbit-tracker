import { expectRecord, readNumber, readOptionalString, readString } from "@/shared/lib/api";
import {
  CATEGORY_NAME_MAX_LENGTH,
  CATEGORY_PREFAB_KEY_MAX_LENGTH,
  keepPrefabKey,
  type Category,
} from "@/features/categories/models";
import type {
  CategoryCreatePayload,
  CategoryFields,
  CategoryUpdatePayload,
  CreateCategoryInput,
  UpdateCategoryInput,
} from "./types";

const LABEL = "category";
const COLOR_PATTERN = /^#[0-9a-fA-F]{6}$/;

/**
 * @param value - one raw category from the API
 * @returns the validated category
 * @throws ApiValidationError when a field is missing or has the wrong type
 */
export const parseCategory = (value: unknown): Category => {
  const record = expectRecord(value, LABEL);
  // Fields this app does not know are kept (and sent back on update) so no data is lost
  return {
    ...record,
    id: readNumber(record, "id", LABEL),
    clientId: readString(record, "clientId", LABEL),
    name: readString(record, "name", LABEL),
    color: readString(record, "color", LABEL),
    icon: readOptionalString(record, "icon", LABEL),
    prefabKey: readOptionalString(record, "prefabKey", LABEL),
    createdAt: readString(record, "createdAt", LABEL),
    updatedAt: readString(record, "updatedAt", LABEL),
    deletedAt: readOptionalString(record, "deletedAt", LABEL),
  };
};

/** @returns whether the category has not been soft-deleted */
export const isLiveCategory = (category: Category): boolean => category.deletedAt === undefined;

/**
 * @returns the fields ready to save (name trimmed, stale prefab key dropped), or null while the
 * name is empty or longer than the API accepts, or the color is not `#RRGGBB`
 */
export const buildCategoryFields = (fields: CategoryFields): CategoryFields | null => {
  const name = fields.name.trim();
  if (name === "" || name.length > CATEGORY_NAME_MAX_LENGTH) return null;
  if (!COLOR_PATTERN.test(fields.color)) return null;
  const prefabKey = keepPrefabKey(fields.prefabKey, name);
  if (prefabKey !== undefined && prefabKey.length > CATEGORY_PREFAB_KEY_MAX_LENGTH) return null;
  return { name, color: fields.color, icon: fields.icon, prefabKey };
};

/**
 * @param input - fields from the dialog or a suggestion
 * @param clientId - new UUID for idempotent replays
 * @returns create body
 * @throws when the fields are not valid (the dialog does not let that through)
 */
export const buildCreateCategoryPayload = (
  input: CreateCategoryInput,
  clientId: string
): CategoryCreatePayload => {
  const fields = buildCategoryFields(input);
  if (!fields) throw new Error("Invalid category");
  return { clientId, ...fields };
};

/**
 * @returns the category with the new name and color; the icon and any field this app does not
 * know stay as they were, and the prefab key stays only while the name still matches its
 * suggestion (a dropped key is sent as null: PATCH replaces the whole row)
 * @throws when the fields are not valid (the dialog does not let that through)
 */
export const buildUpdateCategoryPayload = ({
  category,
  fields,
  baseUpdatedAt,
}: UpdateCategoryInput): CategoryUpdatePayload => {
  const valid = buildCategoryFields({ ...fields, prefabKey: category.prefabKey });
  if (!valid) throw new Error("Invalid category");
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const { createdAt, updatedAt, deletedAt, ...kept } = category;
  return {
    ...kept,
    name: valid.name,
    color: valid.color,
    prefabKey: valid.prefabKey ?? null,
    baseUpdatedAt,
  };
};
