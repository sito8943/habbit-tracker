import clsx from "clsx";
import type { RowsSkeletonProps } from "./types";
import "./styles.css";

/** Placeholders for a list of rows (tile, two lines of text, round check): same box as the real rows */
const RowsSkeleton = ({ count, label }: RowsSkeletonProps) => (
  <div className="rows-skeleton skeleton-fade" role="status" aria-busy="true">
    <span className="rows-skeleton__label">{label}</span>
    <ul className="rows-skeleton__list" aria-hidden="true">
      {Array.from({ length: count }, (_, index) => (
        <li key={index} className="rows-skeleton__row">
          <span className={clsx("rows-skeleton__tile", "skeleton-shape")} />
          <span className="rows-skeleton__body">
            <span className={clsx("rows-skeleton__name", "skeleton-shape")} />
            <span className={clsx("rows-skeleton__sub", "skeleton-shape")} />
          </span>
          <span className={clsx("rows-skeleton__check", "skeleton-shape")} />
        </li>
      ))}
    </ul>
  </div>
);

export default RowsSkeleton;
