import clsx from "clsx";
import { HabitView } from "@/features/habits/hooks";
import { RowsSkeleton } from "@/shared/components/RowsSkeleton";
import { SKELETON_CARD_COUNT, SKELETON_ROW_COUNT } from "./constants";
import type { HabitListSkeletonProps } from "./types";
import "./styles.css";

/** Placeholders for the habits while they load: same shape and size as the real rows or cards */
const HabitListSkeleton = ({ view, label }: HabitListSkeletonProps) => (
  <div className="habit-list-skeleton">
    <div className="habit-list-skeleton__head skeleton-fade" aria-hidden="true">
      <span className={clsx("habit-list-skeleton__heading", "skeleton-shape")} />
      <span className={clsx("habit-list-skeleton__tools", "skeleton-shape")} />
    </div>
    <div className="habit-list-skeleton__group">
      <span
        className={clsx("habit-list-skeleton__group-head", "skeleton-fade", "skeleton-shape")}
        aria-hidden="true"
      />
      {view === HabitView.Grid ? (
        <div className="skeleton-fade" role="status" aria-busy="true">
          <span className="habit-list-skeleton__label">{label}</span>
          <ul className="habit-list-skeleton__grid" aria-hidden="true">
            {Array.from({ length: SKELETON_CARD_COUNT }, (_, index) => (
              <li key={index} className="habit-list-skeleton__card">
                <span className="habit-list-skeleton__top">
                  <span className={clsx("habit-list-skeleton__tile", "skeleton-shape")} />
                  <span className={clsx("habit-list-skeleton__check", "skeleton-shape")} />
                </span>
                <span className={clsx("habit-list-skeleton__name", "skeleton-shape")} />
                <span className={clsx("habit-list-skeleton__sub", "skeleton-shape")} />
              </li>
            ))}
          </ul>
        </div>
      ) : (
        <RowsSkeleton count={SKELETON_ROW_COUNT} label={label} />
      )}
    </div>
  </div>
);

export default HabitListSkeleton;
