import type { HabitListItemViewModel } from "@/features/habits/hooks";

export type HabitCardProps = {
  habit: HabitListItemViewModel;
  /** Not expected on the selected day */
  other: boolean;
  disabled: boolean;
  onSelect: (habitId: number) => void;
  onToggle: (habitId: number) => void;
};
