import type { HeatCell } from "@/features/habits/hooks";

export type HeatmapProps = {
  cells: HeatCell[];
  /** What the cells mean; the all-habits completion text by default */
  ariaLabel?: string;
  /** Whether to display the heatmap in compact mode */
  isCompact?: boolean;
};
