import clsx from "clsx";
import { useDayStrip } from "../../hooks";
import { DAY_STRIP_TEXT } from "./constants";
import "./styles.css";

/** Week of the selected day; picking a day shows and logs that day */
const DayStrip = () => {
  const { days, onPick } = useDayStrip();

  return (
    <nav className="day-strip" aria-label={DAY_STRIP_TEXT.ariaLabel}>
      {days.map((day) => (
        <button
          key={day.date}
          type="button"
          className={clsx("day-strip__day", {
            "day-strip__day--today": day.isToday,
            "day-strip__day--selected": day.isSelected,
          })}
          data-fill={day.fill}
          aria-label={day.label}
          aria-pressed={day.isSelected}
          aria-current={day.isToday ? "date" : undefined}
          disabled={day.isFuture}
          onClick={() => onPick(day.date)}
        >
          <span className="day-strip__num">{day.dayOfMonth}</span>
          <span className="day-strip__weekday">{day.weekday}</span>
        </button>
      ))}
    </nav>
  );
};

export default DayStrip;
