import clsx from "clsx";
import { HEATMAP_TEXT, LEGEND_LEVELS } from "./constants";
import type { HeatmapProps } from "./types";
import { createHeatmapStyle } from "./utils";
import "./styles.css";

/** Weeks as columns (Monday on top), one cell per day, darker = more done */
const Heatmap = ({ cells, ariaLabel = HEATMAP_TEXT.ariaLabel }: HeatmapProps) => (
  <div className="heatmap">
    <div
      className="heatmap__grid"
      style={createHeatmapStyle(cells.length)}
      role="img"
      aria-label={ariaLabel}
    >
      {cells.map((cell) => (
        <span
          key={cell.date}
          className={clsx("heatmap__cell", {
            "heatmap__cell--today": cell.isToday,
            "heatmap__cell--future": cell.isFuture,
          })}
          data-level={cell.level}
          title={cell.isFuture ? undefined : cell.date}
        />
      ))}
    </div>
    <div className="heatmap__legend" aria-hidden="true">
      {HEATMAP_TEXT.less}
      {LEGEND_LEVELS.map((level) => (
        <span key={level} className="heatmap__cell" data-level={level} />
      ))}
      {HEATMAP_TEXT.more}
    </div>
  </div>
);

export default Heatmap;
