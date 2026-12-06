import clsx from "clsx";
import "../Heatmap/styles.css";
import { COMPACT_HEATMAP_LEGEND_LEVELS, COMPACT_HEATMAP_TEXT } from "./constants";
import type { CompactHeatmapProps } from "./types";
import { getColumnsStyle, getLabelStyle, getMonthLabels } from "./utils";
import "./styles.css";

/** 4 rows of consecutive days (top to bottom, then next column), month labels above */
const CompactHeatmap = ({ cells, columns }: CompactHeatmapProps) => (
  <div className="compact-heatmap" style={getColumnsStyle(columns)}>
    <div className="compact-heatmap__months" aria-hidden="true">
      {getMonthLabels(cells).map((label) => (
        <span
          key={label.column}
          className="compact-heatmap__month"
          style={getLabelStyle(label.column)}
        >
          {label.text}
        </span>
      ))}
    </div>
    <div className="compact-heatmap__grid" role="img" aria-label={COMPACT_HEATMAP_TEXT.ariaLabel}>
      {cells.map((cell) => (
        <span
          key={cell.date}
          className={clsx("heatmap__cell", { "heatmap__cell--today": cell.isToday })}
          data-level={cell.level}
          title={cell.date}
        />
      ))}
    </div>
    <div className="compact-heatmap__legend" aria-hidden="true">
      {COMPACT_HEATMAP_TEXT.less}
      {COMPACT_HEATMAP_LEGEND_LEVELS.map((level) => (
        <span key={level} className="heatmap__cell" data-level={level} />
      ))}
      {COMPACT_HEATMAP_TEXT.more}
    </div>
  </div>
);

export default CompactHeatmap;
