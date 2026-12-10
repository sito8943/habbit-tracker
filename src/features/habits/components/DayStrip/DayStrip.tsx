import clsx from "clsx";
import { useTranslation } from "react-i18next";
import { useDayStrip } from "@/features/habits/hooks";
import "./styles.css";

/** Week of the selected day; picking a day shows and logs that day */
const DayStrip = () => {
  const { t } = useTranslation("habits");
  const { days, onPick } = useDayStrip();

  return (
    <nav className="day-strip" aria-label={t("today.dayStrip")}>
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
