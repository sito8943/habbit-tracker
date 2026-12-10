import { useTranslation } from "react-i18next";
import { WEEKDAYS } from "@/features/habits/utils/constants";
import type { WeekdayTogglesProps } from "./types";
import "./styles.css";

/** Seven day toggles, Monday first, for "Some weekdays" */
const WeekdayToggles = ({ mask, onToggle }: WeekdayTogglesProps) => {
  const { t } = useTranslation("habits");

  return (
    <div className="weekday-toggles">
      <div
        role="group"
        aria-label={t("weekdayToggles.ariaLabel")}
        className="weekday-toggles__days"
      >
        {WEEKDAYS.map((day, index) => (
          <button
            key={day}
            type="button"
            aria-label={t(`weekdays.long.${day}`)}
            aria-pressed={(mask & (1 << index)) !== 0}
            className="weekday-toggles__day"
            onClick={() => onToggle(index)}
          >
            {t(`weekdays.toggle.${day}`)}
          </button>
        ))}
      </div>
      {mask === 0 ? (
        <p role="alert" className="weekday-toggles__error">
          {t("weekdayToggles.required")}
        </p>
      ) : null}
    </div>
  );
};

export default WeekdayToggles;
