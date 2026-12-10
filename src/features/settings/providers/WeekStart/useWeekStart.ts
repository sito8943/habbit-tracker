import { useContext } from "react";
import { WeekStartContext } from "./WeekStartContext";
import type { WeekStartContextType } from "./types";

/** First day of the week (setting) and its setter */
export const useWeekStart = (): WeekStartContextType => useContext(WeekStartContext);
