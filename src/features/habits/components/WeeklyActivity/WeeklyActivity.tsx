import clsx from "clsx";
import { WEEKLY_ACTIVITY_TEXT } from "./constants";
import type { WeeklyActivityProps } from "./types";
import { createBarStyle } from "./utils";
import "./styles.css";

/** Days done per weekday as bars, tinted with the habit color (`--habit-color` from a parent) */
const WeeklyActivity = ({ bars, weeks }: WeeklyActivityProps) => (
  <section className="weekly-activity" aria-labelledby="weekly-activity-title">
    <h2 id="weekly-activity-title" className="weekly-activity__title">
      {WEEKLY_ACTIVITY_TEXT.title(weeks)}
    </h2>
    <ol className="weekly-activity__bars">
      {bars.map((bar) => (
        <li
          key={bar.label}
          className={clsx("weekly-activity__day", { "weekly-activity__day--today": bar.isToday })}
          aria-label={WEEKLY_ACTIVITY_TEXT.barLabel(bar.count, bar.label)}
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

export default WeeklyActivity;
