import { faPlus } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { useTranslation } from "react-i18next";
import { CategoryTile } from "@/features/categories/components/CategoryTile";
import type { CategorySuggestionsProps } from "./types";
import "./styles.css";

/** Ready-made categories (not added yet) to add with one click */
const CategorySuggestions = ({ items, disabled, onAdd }: CategorySuggestionsProps) => {
  const { t } = useTranslation("categories");

  if (items.length === 0) return null;

  return (
    <section className="category-suggestions" aria-labelledby="category-suggestions-title">
      <h2 id="category-suggestions-title" className="category-suggestions__title">
        {t("suggestions.title")}
      </h2>
      <p className="category-suggestions__hint">{t("suggestions.hint")}</p>
      <ul className="category-suggestions__list">
        {items.map(({ prefab, name, style }) => (
          <li key={prefab.key} style={style}>
            <button
              type="button"
              className="category-suggestions__chip"
              disabled={disabled}
              aria-label={t("suggestions.add", { name })}
              onClick={() => onAdd(prefab)}
            >
              <CategoryTile name={name} icon={prefab.icon} className="category-suggestions__tile" />
              <span className="category-suggestions__name">{name}</span>
              <FontAwesomeIcon icon={faPlus} className="category-suggestions__plus" />
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
};

export default CategorySuggestions;
