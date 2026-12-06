import clsx from "clsx";
import { useTranslation } from "react-i18next";
import { LEGEND_LEVELS } from "./constants";
import type { HeatmapProps } from "./types";
import { createHeatmapStyle } from "./utils";
import "./styles.css";

/** Weeks as columns (Monday on top), one cell per day, darker = more done */
const Heatmap = ({ cells, ariaLabel, isCompact = false }: HeatmapProps) => {
  const { t } = useTranslation("habits");

  return (
    <div className="heatmap">
      <div className="heatmap__legend" aria-hidden="true">
        {t("heatmap.less")}
        {LEGEND_LEVELS.map((level) => (
          <span key={level} className="heatmap__cell" data-level={level} />
        ))}
        {t("heatmap.more")}
      </div>
      <div
        className="heatmap__grid"
        style={createHeatmapStyle(cells.length)}
        role="img"
        aria-label={ariaLabel ?? t("heatmap.ariaLabel")}
      >
        {cells.map((cell) => (
          <span
            key={cell.date}
            className={clsx("heatmap__cell", {
              "heatmap__cell--today": cell.isToday,
              "heatmap__cell--future": cell.isFuture,
              "heatmap__cell--compact": isCompact,
            })}
            data-level={cell.level}
            title={cell.isFuture ? undefined : cell.date}
          />
        ))}
      </div>
    </div>
  );
};

export default Heatmap;
