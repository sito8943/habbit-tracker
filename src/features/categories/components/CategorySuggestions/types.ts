import type { CategoryPrefab } from "@/features/categories/models";
import type { SuggestionItem } from "@/features/categories/hooks";

export type CategorySuggestionsProps = {
  items: SuggestionItem[];
  disabled: boolean;
  onAdd: (prefab: CategoryPrefab) => void;
};
