import { faListCheck } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import clsx from "clsx";
import { getFaIcon } from "@/shared/lib/icons";
import type { HabitTileProps } from "./types";
import "./styles.css";

/** Square tile tinted with the habit color (reads `--habit-color` from a parent): its icon or a check list */
const HabitTile = ({ icon, className }: HabitTileProps) => (
  <span className={clsx("habit-tile", className)} aria-hidden="true">
    <FontAwesomeIcon icon={getFaIcon(icon) ?? faListCheck} />
  </span>
);

export default HabitTile;
