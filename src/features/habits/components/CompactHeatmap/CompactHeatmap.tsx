import clsx from "clsx";
import { useTranslation } from "react-i18next";
import "@/features/habits/components/Heatmap/styles.css";
import { COMPACT_HEATMAP_LEGEND_LEVELS } from "./constants";
import type { CompactHeatmapProps } from "./types";
import { getColumnsStyle, getLabelStyle, getMonthLabels } from "./utils";
import "./styles.css";

/** 4 rows of consecutive days (top to bottom, then next column), month labels above */
const CompactHeatmap = ({ cells, columns }: CompactHeatmapProps) => {
  const { t, i18n } = useTranslation("habits");

  return (
    <div className="compact-heatmap" style={getColumnsStyle(columns)}>
      <div className="compact-heatmap__months" aria-hidden="true">
        {getMonthLabels(cells, i18n.resolvedLanguage).map((label) => (
          <span
            key={label.column}
            className="compact-heatmap__month"
            style={getLabelStyle(label.column)}
          >
            {label.text}
          </span>
        ))}
      </div>
      <div className="compact-heatmap__grid" role="img" aria-label={t("heatmap.compactAriaLabel")}>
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
        {t("heatmap.less")}
        {COMPACT_HEATMAP_LEGEND_LEVELS.map((level) => (
          <span key={level} className="heatmap__cell" data-level={level} />
        ))}
        {t("heatmap.more")}
      </div>
    </div>
  );
};

export default CompactHeatmap;
