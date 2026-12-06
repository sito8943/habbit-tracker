import { DEFAULT_HEATMAP_COLUMNS, HEATMAP_CELL_PX, HEATMAP_GAP_PX } from "./constants";

/** How many cell columns fit in `width` px (at least 1); a default when the width is unknown */
export const getHeatmapColumns = (width: number): number =>
  width > 0
    ? Math.max(1, Math.floor((width + HEATMAP_GAP_PX) / (HEATMAP_CELL_PX + HEATMAP_GAP_PX)))
    : DEFAULT_HEATMAP_COLUMNS;
