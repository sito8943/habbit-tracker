import type { Category } from "@/features/categories/models";

/** Raw field values */
export type CategoryFormValues = {
  name: string;
  /** `#RRGGBB` */
  color: string;
};

export type UseCategoryDialogProps = {
  open: boolean;
  /** The category to edit; none to create one */
  category?: Category;
  onClose: () => void;
};

export type UseCategoryDialogResult = {
  values: CategoryFormValues;
  isEdit: boolean;
  isSaving: boolean;
  canSave: boolean;
  error: Error | null;
  onNameChange: (name: string) => void;
  onColorSelect: (color: string) => void;
  onSubmit: () => void;
};
