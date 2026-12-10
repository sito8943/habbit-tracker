import type { HabitKind } from "@/features/habits/models";

export type HabitKindFieldProps = {
  value: HabitKind;
  onSelect: (kind: HabitKind) => void;
};
