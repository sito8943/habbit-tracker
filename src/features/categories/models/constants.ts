import type { CategoryPrefab } from "./types";

export const CATEGORY_NAME_MAX_LENGTH = 60;
export const CATEGORY_PREFAB_KEY_MAX_LENGTH = 40;

/** Same ready-made categories as the Android app (names in English and Spanish) */
export const CATEGORY_PREFABS: readonly CategoryPrefab[] = [
  { key: "health", nameEn: "Health", nameEs: "Salud", color: "#e74c3c", icon: "heart-pulse" },
  { key: "fitness", nameEn: "Fitness", nameEs: "Deporte", color: "#f39c12", icon: "dumbbell" },
  { key: "mind", nameEn: "Mind", nameEs: "Mente", color: "#9b59b6", icon: "brain" },
  { key: "learning", nameEn: "Learning", nameEs: "Aprendizaje", color: "#3498db", icon: "book" },
  { key: "work", nameEn: "Work", nameEs: "Trabajo", color: "#1abc9c", icon: "briefcase" },
  { key: "home", nameEn: "Home", nameEs: "Hogar", color: "#2ecc71", icon: "house" },
  { key: "finance", nameEn: "Finance", nameEs: "Finanzas", color: "#2ecc71", icon: "piggy-bank" },
  { key: "social", nameEn: "Social", nameEs: "Social", color: "#3498db", icon: "users" },
];
