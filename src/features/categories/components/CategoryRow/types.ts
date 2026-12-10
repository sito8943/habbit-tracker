import type { CategoryItem } from "@/features/categories/hooks";

export type CategoryRowProps = {
  item: CategoryItem;
  onEdit: () => void;
  onDelete: () => void;
};
