import { WEEKDAY_TOGGLES, WEEKDAY_TOGGLES_TEXT } from "./constants";
import type { WeekdayTogglesProps } from "./types";
import "./styles.css";

/** Seven day toggles, Monday first, for "Some weekdays" */
const WeekdayToggles = ({ mask, onToggle }: WeekdayTogglesProps) => (
  <div className="weekday-toggles">
    <div role="group" aria-label={WEEKDAY_TOGGLES_TEXT.ariaLabel} className="weekday-toggles__days">
      {WEEKDAY_TOGGLES.map((day, index) => (
        <button
          key={day.name}
          type="button"
          aria-label={day.name}
          aria-pressed={(mask & (1 << index)) !== 0}
          className="weekday-toggles__day"
          onClick={() => onToggle(index)}
        >
          {day.short}
        </button>
      ))}
    </div>
    {mask === 0 ? (
      <p role="alert" className="weekday-toggles__error">
        {WEEKDAY_TOGGLES_TEXT.required}
      </p>
    ) : null}
  </div>
);

export default WeekdayToggles;
