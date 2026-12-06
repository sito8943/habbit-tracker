import { faChartColumn, faTrash } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { Button as SitoButton } from "@sito/ui";
import { Link } from "react-router";
import { Button, IconButton } from "../../../../shared/components/Button";
import { getHabitRoute } from "../../../../shared/utils/routes";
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
        <IconButton
          color="error"
          className="selected-habit__delete"
          aria-label={
            isDeletingHabit ? SELECTED_HABIT_CARD_TEXT.deleting : SELECTED_HABIT_CARD_TEXT.delete
          }
          disabled={isSyncing}
          onClick={onDelete}
        >
          <FontAwesomeIcon icon={faTrash} />
        </IconButton>
      </div>
      <dl className="selected-habit__stats">
        <div className="selected-habit__stat">
          <dt className="selected-habit__stat-label">
            {SELECTED_HABIT_CARD_TEXT.streak} ({habit.streakUnit})
          </dt>
          <dd className="selected-habit__stat-value">{habit.streak}</dd>
        </div>
        <div className="selected-habit__stat">
          <dt className="selected-habit__stat-label">{SELECTED_HABIT_CARD_TEXT.bestStreak}</dt>
          <dd className="selected-habit__stat-value">{habit.bestStreak}</dd>
        </div>
      </dl>
      <div className="selected-habit__actions">
        <Button
          variant={habit.logged ? "outlined" : "filled"}
          color={habit.logged ? "secondary" : "primary"}
          className="selected-habit__action"
          disabled={isSyncing}
          onClick={onToggle}
        >
          {habit.actionLabel}
        </Button>
        <SitoButton
          as={Link}
          to={getHabitRoute(habit.id)}
          variant="outlined"
          color="primary"
          className="selected-habit__details"
        >
          <FontAwesomeIcon icon={faChartColumn} />
          {SELECTED_HABIT_CARD_TEXT.openDetails}
        </SitoButton>
      </div>
    </aside>
  );
};

export default SelectedHabitCard;
