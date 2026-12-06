import clsx from "clsx";
import { useTranslation } from "react-i18next";
import type { WeeklyActivityProps } from "./types";
import { createBarStyle } from "./utils";
import "./styles.css";

/** Days done per weekday as bars, tinted with the habit color (`--habit-color` from a parent) */
const WeeklyActivity = ({ bars, weeks }: WeeklyActivityProps) => {
  const { t } = useTranslation("habits");

  return (
    <section className="weekly-activity" aria-labelledby="weekly-activity-title">
      <h2 id="weekly-activity-title" className="weekly-activity__title">
        {t("weekly.title", { count: weeks })}
      </h2>
      <ol className="weekly-activity__bars">
        {bars.map((bar) => (
          <li
            key={bar.label}
            className={clsx("weekly-activity__day", { "weekly-activity__day--today": bar.isToday })}
            aria-label={t("weekly.barLabel", { count: bar.count, weekday: bar.label })}
          >
            <span className="weekly-activity__count" aria-hidden="true">
              {bar.count}
            </span>
            <span className="weekly-activity__track" aria-hidden="true">
              <span className="weekly-activity__bar" style={createBarStyle(bar.percent)} />
            </span>
            <span className="weekly-activity__label" aria-hidden="true">
              {bar.label}
            </span>
          </li>
        ))}
      </ol>
    </section>
  );
};

export default WeeklyActivity;
