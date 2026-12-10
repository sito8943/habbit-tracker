import { useTranslation } from "react-i18next";
import type { GoalProgressProps } from "./types";
import { createFillStyle } from "./utils";
import "./styles.css";

/** Times done (days in a row for a quit habit) against the habit goal, as a bar tinted with `--habit-color` */
const GoalProgress = ({ goal, isQuit = false }: GoalProgressProps) => {
  const { t } = useTranslation("habits");

  return (
    <div className="goal-progress">
      <div className="goal-progress__head">
        <span className="goal-progress__title">{t("goal.title")}</span>
        <span className="goal-progress__count">
          {t(isQuit ? "goal.countQuit" : "goal.count", { done: goal.done, total: goal.total })}
        </span>
      </div>
      <div
        className="goal-progress__track"
        role="progressbar"
        aria-valuenow={goal.done}
        aria-valuemin={0}
        aria-valuemax={goal.total}
        aria-label={t("goal.ariaLabel")}
      >
        <span className="goal-progress__fill" style={createFillStyle(goal.percent)} />
      </div>
      <span className="goal-progress__hint">
        {goal.remaining === 0 ? t("goal.reached") : t("goal.remaining", { count: goal.remaining })}
      </span>
    </div>
  );
};

export default GoalProgress;
