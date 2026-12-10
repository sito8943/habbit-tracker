import { faChevronDown, faFire } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { useId } from "react";
import { useTranslation } from "react-i18next";
import { useHeatmapColumns, useProgressSummary } from "@/features/habits/hooks";
import { CompactHeatmap } from "@/features/habits/components/CompactHeatmap";
import { getProgressStyle } from "./utils";
import "./styles.css";

/** Done count of the selected day; opens the day heatmap */
const ProgressSummary = () => {
  const { t } = useTranslation("habits");
  const { ref, columns } = useHeatmapColumns<HTMLDivElement>();
  const { doneCount, total, percent, streak, expanded, toggleExpanded, heat } =
    useProgressSummary(columns);
  const heatmapId = useId();

  return (
    <div className="progress-summary">
      <button
        type="button"
        className="progress-summary__bar"
        aria-expanded={expanded}
        aria-controls={heatmapId}
        onClick={toggleExpanded}
      >
        <span className="progress-summary__count">
          {t("progress.done", { done: doneCount, count: total })}
        </span>
        <span className="progress-summary__percent">{percent}%</span>
        <span className="progress-summary__spacer" />
        {streak > 0 ? (
          <span className="progress-summary__streak">
            <FontAwesomeIcon icon={faFire} />
            {t("streak", { count: streak })}
          </span>
        ) : null}
        <FontAwesomeIcon icon={faChevronDown} className="progress-summary__chevron" />
        <span className="progress-summary__track" style={getProgressStyle(percent)}>
          <span className="progress-summary__fill" />
        </span>
      </button>
      <div
        id={heatmapId}
        className="progress-summary__collapse"
        data-expanded={expanded}
        inert={!expanded}
        aria-hidden={!expanded}
      >
        <div ref={ref} className="progress-summary__heatmap">
          <CompactHeatmap cells={heat} columns={columns} />
        </div>
      </div>
    </div>
  );
};

export default ProgressSummary;
