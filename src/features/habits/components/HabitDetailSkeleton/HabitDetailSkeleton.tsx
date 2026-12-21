import clsx from "clsx";
import { useTranslation } from "react-i18next";
import "./styles.css";

/** Placeholders for the habit page while it loads: header, history and weekly blocks, stats, action */
const HabitDetailSkeleton = () => {
  const { t } = useTranslation("habits");

  return (
    <div className="habit-detail-skeleton skeleton-fade" role="status" aria-busy="true">
      <span className="habit-detail-skeleton__label">{t("detail.loading")}</span>
      <div className="habit-detail-skeleton__shapes" aria-hidden="true">
        <div className="habit-detail-skeleton__identity">
          <span className={clsx("habit-detail-skeleton__tile", "skeleton-shape")} />
          <span className="habit-detail-skeleton__titles">
            <span className={clsx("habit-detail-skeleton__name", "skeleton-shape")} />
            <span className={clsx("habit-detail-skeleton__sub", "skeleton-shape")} />
          </span>
        </div>
        <div className="habit-detail-skeleton__columns">
          <div className="habit-detail-skeleton__main">
            <span className={clsx("habit-detail-skeleton__heading", "skeleton-shape")} />
            <span className={clsx("habit-detail-skeleton__heatmap", "skeleton-shape")} />
            <span className={clsx("habit-detail-skeleton__heading", "skeleton-shape")} />
            <span className={clsx("habit-detail-skeleton__bars", "skeleton-shape")} />
          </div>
          <div className="habit-detail-skeleton__side">
            <div className="habit-detail-skeleton__stats">
              <span className={clsx("habit-detail-skeleton__stat", "skeleton-shape")} />
              <span className={clsx("habit-detail-skeleton__stat", "skeleton-shape")} />
            </div>
            <span className={clsx("habit-detail-skeleton__action", "skeleton-shape")} />
          </div>
        </div>
      </div>
    </div>
  );
};

export default HabitDetailSkeleton;
