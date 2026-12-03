import { faTrash } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { Button } from "../../../../shared/components/Button";
import { useSelectedHabit } from "../../hooks";
import { HabitTile } from "../HabitTile";
import { SELECTED_HABIT_CARD_TEXT } from "./constants";
import "./styles.css";

/** Side card of Today: the picked habit, its streaks and the main action for the selected day */
const SelectedHabitCard = () => {
  const { habit, isSyncing, isDeletingHabit, onToggle, onDelete } = useSelectedHabit();
  if (!habit) return null;

  return (
    <aside className="selected-habit" aria-label={SELECTED_HABIT_CARD_TEXT.ariaLabel}>
      <div className="selected-habit__head" style={habit.style}>
        <HabitTile />
        <div className="selected-habit__titles">
          <h2 className="selected-habit__name">{habit.name}</h2>
          <p className="selected-habit__frequency">{habit.frequencyLabel}</p>
        </div>
      </div>
      <dl className="selected-habit__stats">
        <div className="selected-habit__stat">
          <dt className="selected-habit__stat-label">{SELECTED_HABIT_CARD_TEXT.streak}</dt>
          <dd className="selected-habit__stat-value">{habit.streak}</dd>
          <dd className="selected-habit__stat-caption">{habit.streakUnit}</dd>
        </div>
        <div className="selected-habit__stat">
          <dt className="selected-habit__stat-label">{SELECTED_HABIT_CARD_TEXT.bestStreak}</dt>
          <dd className="selected-habit__stat-value">{habit.bestStreak}</dd>
          <dd className="selected-habit__stat-caption">
            {SELECTED_HABIT_CARD_TEXT.bestStreakCaption}
          </dd>
        </div>
      </dl>
      <div className="selected-habit__cta">
        <Button
          variant={habit.logged ? "outlined" : "filled"}
          color={habit.logged ? "secondary" : "primary"}
          className="selected-habit__action"
          disabled={isSyncing}
          onClick={onToggle}
        >
          {habit.actionLabel}
        </Button>
        <p className="selected-habit__hint">{habit.actionHint}</p>
      </div>
      <Button
        variant="text"
        color="error"
        className="selected-habit__delete"
        disabled={isSyncing}
        onClick={onDelete}
      >
        <FontAwesomeIcon icon={faTrash} />
        {isDeletingHabit ? SELECTED_HABIT_CARD_TEXT.deleting : SELECTED_HABIT_CARD_TEXT.delete}
      </Button>
    </aside>
  );
};

export default SelectedHabitCard;
