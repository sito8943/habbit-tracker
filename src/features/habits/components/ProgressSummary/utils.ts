import type { CSSProperties } from "react";

/** @param percent - 0..100, read by the track fill as `--progress` */
export const getProgressStyle = (percent: number): CSSProperties =>
  ({ "--progress": `${percent}%` }) as CSSProperties;
