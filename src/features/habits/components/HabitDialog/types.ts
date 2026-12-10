import type { Habit } from "@/features/habits/models";

export type HabitDialogProps = {
  open: boolean;
  /** The habit to edit; none to create one */
  habit?: Habit;
  onClose: () => void;
};
