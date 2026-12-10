import { faTag } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import clsx from "clsx";
import { createCategoryStyle } from "@/features/categories/hooks/useCategoriesView/utils";
import { useFaIcon } from "@/shared/lib/icons";
import type { CategoryChipProps } from "./types";
import "./styles.css";

/** Small label with the category icon and name, tinted with its color */
const CategoryChip = ({ name, icon, color, className }: CategoryChipProps) => {
  const definition = useFaIcon(icon);

  return (
    <span className={clsx("category-chip", className)} style={createCategoryStyle(color)}>
      <FontAwesomeIcon icon={definition ?? faTag} className="category-chip__icon" />
      <span className="category-chip__name">{name}</span>
    </span>
  );
};

export default CategoryChip;
