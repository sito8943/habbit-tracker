import type { Habit } from "../../models";

export type HabitDialogProps = {
  open: boolean;
  /** The habit to edit; none to create one */
  habit?: Habit;
  onClose: () => void;
};
