import { createContext } from "react";
import { DEFAULT_WEEK_START } from "@/features/habits/models";
import type { WeekStartContextType } from "./types";

/** Without a provider the mobile default applies and changes are ignored */
export const WeekStartContext = createContext<WeekStartContextType>({
  weekStart: DEFAULT_WEEK_START,
  setWeekStart: () => undefined,
});
