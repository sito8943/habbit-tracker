import { faSpinner, faXmark } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { useHabitList } from "../../hooks";
import { IconButton } from "../../../../shared/components/Button";
import { Notice } from "../../../../shared/components/Notice";
import type { HabitListProps } from "../types";
import clsx from "clsx";
import "./styles.css";

const HabitList = ({ onInteraction }: HabitListProps) => {
  const { items, isEmpty, error, isSyncing, isDeletingHabit, onDelete, onToggle } = useHabitList({
    onInteraction,
  });

  if (isEmpty) {
    return <p className="habit-list__empty">No habits yet. Add one below!</p>;
  }

  return (
    <ul className="habit-list">
      {error ? (
        <Notice role="alert" tone="error" className="habit-list__notice">
          {error.message}
        </Notice>
      ) : null}
      {items.map((habit) => {
        return (
          <li key={habit.id} className="habit-list__item" style={habit.style}>
            <input
              disabled={isSyncing}
              type="checkbox"
              id={habit.inputId}
              checked={habit.logged}
              onChange={() => onToggle(habit.id)}
              className="habit-list__checkbox"
            />
            <label
              htmlFor={habit.inputId}
              className={clsx("habit-list__label", { "habit-list__label--logged": habit.logged })}
            >
              {habit.name}
            </label>
            {habit.streak > 0 && (
              <span title="Current streak" className="habit-list__streak">
                {habit.streak}d
              </span>
            )}
            <IconButton
              onClick={() => onDelete(habit.id)}
              disabled={isSyncing}
              aria-label="Delete habit"
              color="error"
              variant="text"
            >
              <FontAwesomeIcon icon={isDeletingHabit ? faSpinner : faXmark} />
            </IconButton>
          </li>
        );
      })}
    </ul>
  );
};

export default HabitList;
