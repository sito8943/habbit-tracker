export type HabitCheckProps = {
  checked: boolean;
  /** Says what checking does, e.g. "Mark Read as done" */
  label: string;
  disabled?: boolean;
  /** Quit habit: checked means "relapsed that day", unchecked means clean */
  relapse?: boolean;
  onToggle: () => void;
};
