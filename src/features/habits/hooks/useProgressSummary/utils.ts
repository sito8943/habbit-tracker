import { HEAT_LEVELS } from "./constants";
import type { HeatLevel } from "./types";

/** @param completion - share of habits done on a day, 0..1 */
export const getHeatLevel = (completion: number): HeatLevel => {
  if (completion <= 0) return 0;
  return Math.min(HEAT_LEVELS, Math.ceil(completion * HEAT_LEVELS)) as HeatLevel;
};
