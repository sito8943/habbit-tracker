import { faTag } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import clsx from "clsx";
import { getCategoryIcon } from "@/features/categories/components/CategoryTile/utils";
import { createCategoryStyle } from "@/features/categories/hooks/useCategoriesView/utils";
import type { CategoryChipProps } from "./types";
import "./styles.css";

/** Small label with the category icon and name, tinted with its color */
const CategoryChip = ({ name, icon, color, className }: CategoryChipProps) => (
  <span className={clsx("category-chip", className)} style={createCategoryStyle(color)}>
    <FontAwesomeIcon icon={getCategoryIcon(icon) ?? faTag} className="category-chip__icon" />
    <span className="category-chip__name">{name}</span>
  </span>
);

export default CategoryChip;
