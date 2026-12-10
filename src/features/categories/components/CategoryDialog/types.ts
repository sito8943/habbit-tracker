import type { Category } from "@/features/categories/models";

export type CategoryDialogProps = {
  open: boolean;
  /** The category to edit; none to create one */
  category?: Category;
  onClose: () => void;
};
