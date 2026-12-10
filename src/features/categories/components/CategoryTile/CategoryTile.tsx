import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import clsx from "clsx";
import type { CategoryTileProps } from "./types";
import { useFaIcon } from "@/shared/lib/icons";
import { getInitial } from "./utils";
import "./styles.css";

/** Square tile tinted with the category color (reads `--category-color` from a parent) */
const CategoryTile = ({ name, icon, className }: CategoryTileProps) => {
  const definition = useFaIcon(icon);

  return (
    <span className={clsx("category-tile", className)} aria-hidden="true">
      {definition ? <FontAwesomeIcon icon={definition} /> : getInitial(name)}
    </span>
  );
};

export default CategoryTile;
