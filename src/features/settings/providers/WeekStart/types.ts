import type { ReactNode } from "react";
import type { WeekStart } from "@/features/habits/models";

export type WeekStartContextType = {
  weekStart: WeekStart;
  setWeekStart: (weekStart: WeekStart) => void;
};

export type WeekStartProviderProps = {
  children: ReactNode;
};
