import { GOAL_PROGRESS_TEXT } from "./constants";
import type { GoalProgressProps } from "./types";
import { createFillStyle } from "./utils";
import "./styles.css";

/** Times done against the habit goal, as a bar tinted with `--habit-color` */
const GoalProgress = ({ goal }: GoalProgressProps) => (
  <div className="goal-progress">
    <div className="goal-progress__head">
      <span className="goal-progress__title">{GOAL_PROGRESS_TEXT.title}</span>
      <span className="goal-progress__count">
        {GOAL_PROGRESS_TEXT.count(goal.done, goal.total)}
      </span>
    </div>
    <div
      className="goal-progress__track"
      role="progressbar"
      aria-valuenow={goal.done}
      aria-valuemin={0}
      aria-valuemax={goal.total}
      aria-label={GOAL_PROGRESS_TEXT.ariaLabel}
    >
      <span className="goal-progress__fill" style={createFillStyle(goal.percent)} />
    </div>
    <span className="goal-progress__hint">{GOAL_PROGRESS_TEXT.remaining(goal.remaining)}</span>
  </div>
);

export default GoalProgress;
