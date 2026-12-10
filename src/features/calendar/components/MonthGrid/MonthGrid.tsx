import clsx from "clsx";
import { useTranslation } from "react-i18next";
import { getWeekdaysFrom } from "@/features/habits/utils/habits";
import { useWeekStart } from "@/features/settings/providers/WeekStart";
import { useCalendarMonth } from "@/features/calendar/hooks";
import type { MonthGridProps } from "./types";
import "./styles.css";

/** One month, weeks starting on the chosen day: each past day shows how many habits got done; pick one to log it */
const MonthGrid = ({ year, month }: MonthGridProps) => {
  const { t } = useTranslation(["calendar", "habits"]);
  const { weekStart } = useWeekStart();
  const { leadingBlanks, days, onPick } = useCalendarMonth({ year, month });

  return (
    <div className="month-grid">
      <div className="month-grid__days" role="group" aria-label={t("grid.ariaLabel")}>
        {getWeekdaysFrom(weekStart).map((weekday) => (
          <span key={weekday} className="month-grid__weekday" aria-hidden="true">
            {t(`habits:weekdays.short.${weekday}`)}
          </span>
        ))}
        {Array.from({ length: leadingBlanks }, (_, index) => (
          <span key={`blank-${index}`} aria-hidden="true" />
        ))}
        {days.map((day) => (
          <button
            key={day.date}
            type="button"
            className={clsx("month-grid__day", {
              "month-grid__day--today": day.isToday,
              "month-grid__day--selected": day.isSelected,
            })}
            data-fill={day.fill}
            aria-label={day.label}
            aria-pressed={day.isSelected}
            aria-current={day.isToday ? "date" : undefined}
            disabled={day.isFuture}
            onClick={() => onPick(day.date)}
          >
            <span className="month-grid__num">{day.dayOfMonth}</span>
            {day.isFuture || day.total === 0 ? null : (
              <span className="month-grid__ratio" aria-hidden="true">
                {day.done}/{day.total}
              </span>
            )}
          </button>
        ))}
      </div>
      <ul className="month-grid__legend">
        <li className="month-grid__legend-item">
          <span className="month-grid__swatch month-grid__swatch--full" />
          {t("grid.legend.allDone")}
        </li>
        <li className="month-grid__legend-item">
          <span className="month-grid__swatch month-grid__swatch--partial" />
          {t("grid.legend.someDone")}
        </li>
        <li className="month-grid__legend-item">
          <span className="month-grid__swatch month-grid__swatch--selected" />
          {t("grid.legend.selected")}
        </li>
        <li className="month-grid__legend-item">
          <span className="month-grid__swatch month-grid__swatch--today" />
          {t("grid.legend.today")}
        </li>
      </ul>
    </div>
  );
};

export default MonthGrid;
