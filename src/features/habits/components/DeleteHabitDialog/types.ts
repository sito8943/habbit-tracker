export type DeleteHabitDialogProps = {
  open: boolean;
  habitName: string;
  isDeleting: boolean;
  onCancel: () => void;
  onConfirm: () => void;
};
