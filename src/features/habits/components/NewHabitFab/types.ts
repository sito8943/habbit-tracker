export type NewHabitFabProps = {
  /** Controlled open state of the dialog; leave out to let the button own it */
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
};
