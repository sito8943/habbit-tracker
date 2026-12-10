export type DeleteCategoryDialogProps = {
  open: boolean;
  categoryName: string;
  isDeleting: boolean;
  onCancel: () => void;
  onConfirm: () => void;
};
