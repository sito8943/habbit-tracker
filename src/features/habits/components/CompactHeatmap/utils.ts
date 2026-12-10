import type { CSSProperties } from "react";
import type { HeatCell } from "@/features/habits/hooks";
import { COMPACT_HEATMAP_ROWS, MONTH_LABEL_MIN_GAP } from "./constants";
import type { MonthLabel } from "./types";

/** Column count as a CSS variable, shared by the labels row and the grid */
export const getColumnsStyle = (columns: number): CSSProperties =>
  ({ "--heatmap-columns": columns }) as CSSProperties;

/** First grid column (1-based) of a label */
export const getLabelStyle = (column: number): CSSProperties =>
  ({ gridColumnStart: column + 1 }) as CSSProperties;

/**
 * Short month name over the column that holds the 1st of a month (or column 0),
 * skipped when it is fewer than 3 columns after the previous label
 */
export const getMonthLabels = (cells: HeatCell[], locale?: string): MonthLabel[] => {
  const format = new Intl.DateTimeFormat(locale, { month: "short" });
  const labels: MonthLabel[] = [];
  let lastColumn = -Infinity;
  cells.forEach((cell, index) => {
    const column = Math.floor(index / COMPACT_HEATMAP_ROWS);
    const [year, month, day] = cell.date.split("-").map(Number);
    const startsLabel = index === 0 || day === 1;
    if (!startsLabel || column - lastColumn < MONTH_LABEL_MIN_GAP) return;
    lastColumn = column;
    labels.push({ text: format.format(new Date(year, month - 1, 1)), column });
  });
  return labels;
};
