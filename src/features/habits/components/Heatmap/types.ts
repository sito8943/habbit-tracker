import type { HeatCell } from "../../hooks";

export type HeatmapProps = {
  cells: HeatCell[];
  /** What the cells mean; the all-habits completion text by default */
  ariaLabel?: string;
};
