import { faChevronDown, faFire } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { useId } from "react";
import { useProgressSummary } from "../../hooks";
import { Heatmap } from "../Heatmap";
import { PROGRESS_TEXT } from "./constants";
import { getProgressStyle } from "./utils";
import "./styles.css";

/** Done count of the selected day; opens the 26-week heatmap */
const ProgressSummary = () => {
  const { doneCount, total, percent, streak, expanded, toggleExpanded, heat } =
    useProgressSummary();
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
        <span className="progress-summary__count">{PROGRESS_TEXT.done(doneCount, total)}</span>
        <span className="progress-summary__percent">{PROGRESS_TEXT.percent(percent)}</span>
        {streak > 0 ? (
          <span className="progress-summary__streak">
            <FontAwesomeIcon icon={faFire} />
            {PROGRESS_TEXT.streak(streak)}
          </span>
        ) : null}
        <FontAwesomeIcon icon={faChevronDown} className="progress-summary__chevron" />
        <span className="progress-summary__track" style={getProgressStyle(percent)}>
          <span className="progress-summary__fill" />
        </span>
      </button>
      <div id={heatmapId} hidden={!expanded}>
        {expanded ? <Heatmap cells={heat} /> : null}
      </div>
    </div>
  );
};

export default ProgressSummary;
