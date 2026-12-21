import clsx from "clsx";
import "./styles.css";

/** Placeholder for the side card of Today while the habits load: same box as SelectedHabitCard */
const SelectedHabitSkeleton = () => (
  <div className="selected-habit-skeleton skeleton-fade" aria-hidden="true">
    <div className="selected-habit-skeleton__head">
      <span className={clsx("selected-habit-skeleton__tile", "skeleton-shape")} />
      <span className="selected-habit-skeleton__titles">
        <span className={clsx("selected-habit-skeleton__name", "skeleton-shape")} />
        <span className={clsx("selected-habit-skeleton__sub", "skeleton-shape")} />
      </span>
    </div>
    <span className={clsx("selected-habit-skeleton__stats", "skeleton-shape")} />
    <span className={clsx("selected-habit-skeleton__action", "skeleton-shape")} />
    <span className={clsx("selected-habit-skeleton__action", "skeleton-shape")} />
    <span className={clsx("selected-habit-skeleton__action", "skeleton-shape")} />
  </div>
);

export default SelectedHabitSkeleton;
