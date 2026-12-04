export type HabitCheckProps = {
  checked: boolean;
  /** Says what checking does, e.g. "Mark Read as done" */
  label: string;
  disabled?: boolean;
  onToggle: () => void;
};
