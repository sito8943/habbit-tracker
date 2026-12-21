import { Skeleton } from "@sito/ui";
import { HabitView } from "@/features/habits/hooks";
import { SKELETON_CARD_COUNT, SKELETON_ROW_COUNT } from "./constants";
import type { HabitListSkeletonProps } from "./types";
import "./styles.css";

/** Placeholders for the habits while they load: same shape and size as the real rows or cards */
const HabitListSkeleton = ({ view, label }: HabitListSkeletonProps) => {
  if (view !== HabitView.Grid) {
    return <Skeleton variant="rows" count={SKELETON_ROW_COUNT} label={label} />;
  }

  return (
    <div className="habit-list-skeleton" role="status" aria-busy="true">
      <span className="habit-list-skeleton__label">{label}</span>
      <ul className="habit-list-skeleton__grid" aria-hidden="true">
        {Array.from({ length: SKELETON_CARD_COUNT }, (_, index) => (
          <li key={index} className="habit-list-skeleton__card">
            <span className="habit-list-skeleton__tile" />
            <span className="habit-list-skeleton__name" />
            <span className="habit-list-skeleton__sub" />
          </li>
        ))}
      </ul>
    </div>
  );
};

export default HabitListSkeleton;
