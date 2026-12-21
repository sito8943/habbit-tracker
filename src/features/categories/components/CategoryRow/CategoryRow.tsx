import { faTrash } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { useTranslation } from "react-i18next";
import { IconButton } from "@/shared/components/Button";
import { CategoryTile } from "@/features/categories/components/CategoryTile";
import type { CategoryRowProps } from "./types";
import "./styles.css";

/** A category: its body opens the editor, the trash button asks to delete it */
const CategoryRow = ({ item, onEdit, onDelete }: CategoryRowProps) => {
  const { t } = useTranslation("categories");
  const { category, name, habitCount, style } = item;

  return (
    <li className="category-row" style={style}>
      <CategoryTile name={name} icon={category.icon} />
      <button
        type="button"
        className="category-row__body"
        aria-label={t("list.edit", { name })}
        onClick={onEdit}
      >
        <span className="category-row__name">{name}</span>
        {habitCount === undefined ? null : (
          <span className="category-row__sub">{t("list.habitCount", { count: habitCount })}</span>
        )}
      </button>
      <IconButton color="secondary" aria-label={t("list.delete", { name })} onClick={onDelete}>
        <FontAwesomeIcon icon={faTrash} />
      </IconButton>
    </li>
  );
};

export default CategoryRow;
