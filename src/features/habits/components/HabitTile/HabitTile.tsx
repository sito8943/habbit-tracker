import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import clsx from "clsx";
import { getInitial } from "@/features/categories/components/CategoryTile/utils";
import { useFaIcon } from "@/shared/lib/icons";
import type { HabitTileProps } from "./types";
import "./styles.css";

/**
 * Square tile tinted with the habit color (reads `--habit-color` from a parent): its icon, or the
 * first letter of its name while it has none, the name is not one we know or the icon is loading
 */
const HabitTile = ({ name, icon, className }: HabitTileProps) => {
  const definition = useFaIcon(icon);

  return (
    <span className={clsx("habit-tile", className)} aria-hidden="true">
      {definition ? <FontAwesomeIcon icon={definition} /> : getInitial(name)}
    </span>
  );
};

export default HabitTile;
