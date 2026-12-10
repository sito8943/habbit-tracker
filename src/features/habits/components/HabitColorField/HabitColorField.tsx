import { faCheck } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { useId } from "react";
import { useTranslation } from "react-i18next";
import { createHabitStyle } from "@/features/habits/hooks";
import { HABIT_COLORS } from "@/features/habits/utils/constants";
import type { HabitColorFieldProps } from "./types";
import "./styles.css";

/** Swatches to pick the habit colour (a radio group) */
const HabitColorField = ({ value, onSelect }: HabitColorFieldProps) => {
  const { t } = useTranslation("habits");
  const legendId = useId();

  return (
    <fieldset className="habit-color-field">
      <legend id={legendId} className="habit-color-field__legend">
        {t("colors.legend")}
      </legend>
      <div role="radiogroup" aria-labelledby={legendId} className="habit-color-field__swatches">
        {HABIT_COLORS.map((color) => {
          const checked = color.value === value;
          return (
            <button
              key={color.value}
              type="button"
              role="radio"
              aria-checked={checked}
              aria-label={t(`colors.names.${color.key}`)}
              className="habit-color-field__swatch"
              style={createHabitStyle(color.value)}
              onClick={() => onSelect(color.value)}
            >
              {checked ? <FontAwesomeIcon icon={faCheck} /> : null}
            </button>
          );
        })}
      </div>
    </fieldset>
  );
};

export default HabitColorField;
