import { Language } from "@/lang/constants";
import { CATEGORY_PREFABS } from "./constants";
import type { Category, CategoryChipData, CategoryPrefab } from "./types";

const PREFAB_NAMES: Record<Language, (prefab: CategoryPrefab) => string> = {
  en: (prefab) => prefab.nameEn,
  es: (prefab) => prefab.nameEs,
  ca: (prefab) => prefab.nameCa,
};

/** @returns the prefab's name in the given language */
export const prefabName = (prefab: CategoryPrefab, language: Language): string =>
  PREFAB_NAMES[language](prefab);

/** @returns whether `name` is the prefab's name in any language (any case, trimmed) */
export const prefabMatches = (prefab: CategoryPrefab, name: string): boolean => {
  const wanted = name.trim().toLowerCase();
  return Object.values(Language).some(
    (language) => wanted === prefabName(prefab, language).toLowerCase()
  );
};

/**
 * @returns the category's name, or the prefab's name in the current language while it keeps its
 * `prefabKey`
 */
export const displayName = (category: Category, language: Language): string => {
  const prefab = CATEGORY_PREFABS.find((candidate) => candidate.key === category.prefabKey);
  return prefab ? prefabName(prefab, language) : category.name;
};

/** @returns the prefab key while `name` still matches that prefab, otherwise undefined */
export const keepPrefabKey = (key: string | undefined, name: string): string | undefined =>
  key !== undefined && CATEGORY_PREFABS.some((p) => p.key === key && prefabMatches(p, name))
    ? key
    : undefined;

/** @returns the prefabs not added yet, by key or by name in any language */
export const suggestions = (categories: readonly Category[]): CategoryPrefab[] => {
  const keys = new Set(categories.flatMap((category) => category.prefabKey ?? []));
  return CATEGORY_PREFABS.filter(
    (prefab) =>
      !keys.has(prefab.key) && !categories.some((category) => prefabMatches(prefab, category.name))
  );
};

/** @returns the category as a chip: its name in the current language, color and icon */
export const toCategoryChip = (category: Category, language: Language): CategoryChipData => ({
  id: category.id,
  name: displayName(category, language),
  icon: category.icon,
  color: category.color,
});

/** @returns the chip of the category with that id, or undefined for no id or an unknown one */
export const findCategoryChip = (
  categories: readonly Category[],
  categoryId: number | undefined,
  language: Language
): CategoryChipData | undefined => {
  const category = categories.find((candidate) => candidate.id === categoryId);
  return category ? toCategoryChip(category, language) : undefined;
};
