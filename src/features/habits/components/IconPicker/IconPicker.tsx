import { faListCheck } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { useId, useMemo, useRef, useState, type KeyboardEvent } from "react";
import { useTranslation } from "react-i18next";
import { createHabitStyle } from "@/features/habits/hooks";
import { HabitField } from "@/features/habits/components/HabitField";
import { searchFaIcons } from "@/shared/lib/icons";
import type { IconPickerProps } from "./types";
import { getIconLabel, getNextIndex } from "./utils";
import "./styles.css";

/**
 * Optional icon of the habit: the default first, then the catalog (filtered by the search) as a
 * radio group with one tab stop; arrows, Home and End move and pick
 */
const IconPicker = ({ value, color, onSelect }: IconPickerProps) => {
  const { t } = useTranslation("habits");
  const legendId = useId();
  const searchId = useId();
  const [query, setQuery] = useState("");
  const cells = useRef<(HTMLButtonElement | null)[]>([]);
  const results = useMemo(() => searchFaIcons(query), [query]);
  // The default icon is option 0; a name the catalog lacks leaves no option checked
  const options = useMemo(() => [null, ...results.map((entry) => entry.name)], [results]);
  const checkedIndex = options.indexOf(value);
  const stopIndex = Math.max(checkedIndex, 0);

  const onKeyDown = (event: KeyboardEvent, index: number) => {
    const next = getNextIndex(event.key, index, options.length);
    if (next === null) return;
    event.preventDefault();
    onSelect(options[next]);
    cells.current[next]?.focus();
  };

  return (
    <fieldset className="icon-picker" style={createHabitStyle(color)}>
      <legend id={legendId} className="icon-picker__legend">
        {t("iconField.legend")}
      </legend>
      <HabitField
        id={searchId}
        type="search"
        label={t("iconField.searchLabel")}
        placeholder={t("iconField.searchPlaceholder")}
        autoComplete="off"
        value={query}
        onValueChange={setQuery}
      />
      <div role="radiogroup" aria-labelledby={legendId} className="icon-picker__grid">
        {options.map((name, index) => {
          const label = name === null ? t("iconField.default") : getIconLabel(name);
          const entry = results[index - 1];
          return (
            <button
              key={name ?? "default"}
              ref={(node) => {
                cells.current[index] = node;
              }}
              type="button"
              role="radio"
              aria-checked={index === checkedIndex}
              aria-label={label}
              title={label}
              tabIndex={index === stopIndex ? 0 : -1}
              className="icon-picker__cell"
              onClick={() => onSelect(name)}
              onKeyDown={(event) => onKeyDown(event, index)}
            >
              <FontAwesomeIcon icon={entry ? entry.icon : faListCheck} />
            </button>
          );
        })}
      </div>
      {results.length === 0 ? (
        <p role="status" className="icon-picker__hint">
          {t("iconField.noResults")}
        </p>
      ) : null}
      <p className="icon-picker__hint">{t("iconField.credit")}</p>
    </fieldset>
  );
};

export default IconPicker;
