import type { HabitGoalProgress } from "@/features/habits/hooks";

export type GoalProgressProps = {
  goal: HabitGoalProgress;
  /** Quit habit: the goal is days in a row without a relapse, not times done */
  isQuit?: boolean;
};
