import type { CSSProperties } from "react";

/** Fill width as a CSS variable, so styles.css decides how it is drawn */
export const createFillStyle = (percent: number): CSSProperties =>
  ({ "--goal-fill": `${percent}%` }) as CSSProperties;
