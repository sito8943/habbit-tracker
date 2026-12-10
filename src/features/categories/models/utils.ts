import { CATEGORY_PREFABS } from "./constants";
import type { Category, CategoryChipData, CategoryPrefab } from "./types";

/** @returns the prefab's name in the given language */
export const prefabName = (prefab: CategoryPrefab, spanish: boolean): string =>
  spanish ? prefab.nameEs : prefab.nameEn;

/** @returns whether `name` is the prefab's name in either language (any case, trimmed) */
export const prefabMatches = (prefab: CategoryPrefab, name: string): boolean => {
  const wanted = name.trim().toLowerCase();
  return wanted === prefab.nameEn.toLowerCase() || wanted === prefab.nameEs.toLowerCase();
};

/**
 * @returns the category's name, or the prefab's name in the current language while it keeps its
 * `prefabKey`
 */
export const displayName = (category: Category, spanish: boolean): string => {
  const prefab = CATEGORY_PREFABS.find((candidate) => candidate.key === category.prefabKey);
  return prefab ? prefabName(prefab, spanish) : category.name;
};

/** @returns the prefab key while `name` still matches that prefab, otherwise undefined */
export const keepPrefabKey = (key: string | undefined, name: string): string | undefined =>
  key !== undefined && CATEGORY_PREFABS.some((p) => p.key === key && prefabMatches(p, name))
    ? key
    : undefined;

/** @returns the prefabs not added yet, by key or by name in either language */
export const suggestions = (categories: readonly Category[]): CategoryPrefab[] => {
  const keys = new Set(categories.flatMap((category) => category.prefabKey ?? []));
  return CATEGORY_PREFABS.filter(
    (prefab) =>
      !keys.has(prefab.key) && !categories.some((category) => prefabMatches(prefab, category.name))
  );
};

/** @returns the category as a chip: its name in the current language, color and icon */
export const toCategoryChip = (category: Category, spanish: boolean): CategoryChipData => ({
  id: category.id,
  name: displayName(category, spanish),
  icon: category.icon,
  color: category.color,
});

/** @returns the chip of the category with that id, or undefined for no id or an unknown one */
export const findCategoryChip = (
  categories: readonly Category[],
  categoryId: number | undefined,
  spanish: boolean
): CategoryChipData | undefined => {
  const category = categories.find((candidate) => candidate.id === categoryId);
  return category ? toCategoryChip(category, spanish) : undefined;
};
