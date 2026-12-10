import { useId } from "react";
import { useTranslation } from "react-i18next";
import { CategoryChip } from "@/features/categories/components/CategoryChip";
import type { HabitCategoryFieldProps } from "./types";
import "./styles.css";

/** Optional category of the habit: "No category" first, then the user's categories (a radio group) */
const HabitCategoryField = ({ categories, value, onSelect }: HabitCategoryFieldProps) => {
  const { t } = useTranslation("habits");
  const legendId = useId();

  return (
    <fieldset className="habit-category-field">
      <legend id={legendId} className="habit-category-field__legend">
        {t("categoryField.legend")}
      </legend>
      <div role="radiogroup" aria-labelledby={legendId} className="habit-category-field__options">
        <button
          type="button"
          role="radio"
          aria-checked={value === null}
          className="habit-category-field__option habit-category-field__none"
          onClick={() => onSelect(null)}
        >
          {t("categoryField.none")}
        </button>
        {categories.map((category) => (
          <button
            key={category.id}
            type="button"
            role="radio"
            aria-checked={category.id === value}
            className="habit-category-field__option"
            onClick={() => onSelect(category.id)}
          >
            <CategoryChip
              name={category.name}
              icon={category.icon}
              color={category.color}
              className="habit-category-field__chip"
            />
          </button>
        ))}
      </div>
      {categories.length === 0 ? (
        <p className="habit-category-field__hint">{t("categoryField.empty")}</p>
      ) : null}
    </fieldset>
  );
};

export default HabitCategoryField;
