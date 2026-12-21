import clsx from "clsx";
import "./styles.css";

/** Placeholder for the progress card of Today while the habits load: same box, no numbers */
const ProgressSummarySkeleton = () => (
  <div className="progress-summary-skeleton skeleton-fade" aria-hidden="true">
    <div className="progress-summary-skeleton__bar">
      <span className={clsx("progress-summary-skeleton__count", "skeleton-shape")} />
      <span className={clsx("progress-summary-skeleton__percent", "skeleton-shape")} />
    </div>
    <span className={clsx("progress-summary-skeleton__track", "skeleton-shape")} />
    <span className={clsx("progress-summary-skeleton__heatmap", "skeleton-shape")} />
  </div>
);

export default ProgressSummarySkeleton;
