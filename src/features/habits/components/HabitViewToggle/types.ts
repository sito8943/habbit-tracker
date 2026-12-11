import type { HabitView } from "@/features/habits/hooks";

export type HabitViewToggleProps = {
  value: HabitView;
  onChange: (view: HabitView) => void;
};
