import { faListCheck } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import clsx from "clsx";
import type { HabitTileProps } from "./types";
import "./styles.css";

/** Square icon tile tinted with the habit color (reads `--habit-color` from a parent) */
const HabitTile = ({ className }: HabitTileProps) => (
  <span className={clsx("habit-tile", className)} aria-hidden="true">
    <FontAwesomeIcon icon={faListCheck} />
  </span>
);

export default HabitTile;
