import type { HabitListItemViewModel } from "@/features/habits/hooks";

export type HabitRowProps = {
  habit: HabitListItemViewModel;
  /** Show the category chip (the grouped list already says it in the section header) */
  showCategory: boolean;
  /** Not expected on the selected day */
  other: boolean;
  disabled: boolean;
  onSelect: (habitId: number) => void;
  onToggle: (habitId: number) => void;
};

export type HabitListProps = {
  /** Opens the new habit dialog (the first-use empty state's button) */
  onNewHabit: () => void;
};
