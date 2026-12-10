import { useMemo } from "react";
import useLocalStorage from "@/shared/hooks/useLocalStorage";
import { DEFAULT_WEEK_START } from "@/features/habits/models";
import { WeekStartContext } from "./WeekStartContext";
import { WEEK_START_STORAGE_KEY } from "./constants";
import type { WeekStartProviderProps } from "./types";
import { toWeekStart } from "./utils";

/** Keeps the first day of the week in localStorage; Sunday until the user picks one (like mobile) */
export const WeekStartProvider = ({ children }: WeekStartProviderProps) => {
  const [stored, setWeekStart] = useLocalStorage(WEEK_START_STORAGE_KEY, DEFAULT_WEEK_START);
  const weekStart = toWeekStart(stored);

  const value = useMemo(() => ({ weekStart, setWeekStart }), [weekStart, setWeekStart]);

  return <WeekStartContext.Provider value={value}>{children}</WeekStartContext.Provider>;
};
