import type { CSSProperties } from "react";

/** Bar height as a CSS variable, so styles.css decides how it is drawn */
export const createBarStyle = (percent: number): CSSProperties =>
  ({ "--bar-fill": `${percent}%` }) as CSSProperties;
