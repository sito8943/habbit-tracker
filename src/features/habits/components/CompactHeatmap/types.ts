import type { HeatCell } from "@/features/habits/hooks";

export type CompactHeatmapProps = {
  cells: HeatCell[];
  /** Cell columns; cells fill them top to bottom */
  columns: number;
};

export type MonthLabel = {
  text: string;
  /** 0-based grid column */
  column: number;
};
