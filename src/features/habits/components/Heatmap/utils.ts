import type { CSSProperties } from "react";
import { DAYS_PER_WEEK } from "./constants";

/** Week count as a CSS variable, so the grid gets one fluid column per week */
export const createHeatmapStyle = (cellCount: number): CSSProperties =>
  ({ "--heatmap-weeks": Math.max(1, Math.ceil(cellCount / DAYS_PER_WEEK)) }) as CSSProperties;
