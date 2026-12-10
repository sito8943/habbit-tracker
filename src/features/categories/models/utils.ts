import { CATEGORY_PREFABS } from "./constants";
import type { Category, CategoryPrefab } from "./types";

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
