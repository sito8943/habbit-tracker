import type { HabitView } from "@/features/habits/hooks";

export type HabitListSkeletonProps = {
  /** Shapes the placeholders like the rows or like the grid cards */
  view: HabitView;
  /** What is loading, read once by screen readers */
  label: string;
};
