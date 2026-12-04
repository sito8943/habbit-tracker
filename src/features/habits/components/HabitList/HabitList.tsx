import { faFire } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import clsx from "clsx";
import { useHabitList } from "../../hooks";
import { Notice } from "../../../../shared/components/Notice";
import { HabitCheck } from "../HabitCheck";
import { HabitTile } from "../HabitTile";
import { HABIT_LIST_TEXT } from "./constants";
import "./styles.css";

/** Habits of the selected day: pick one to see it in the side card, check it to log the day */
const HabitList = () => {
  const { items, isEmpty, error, isSyncing, onToggle, onSelect } = useHabitList();

  if (isEmpty) {
    return (
      <div className="habit-list__empty">
        <p className="habit-list__empty-title">{HABIT_LIST_TEXT.empty}</p>
        <p className="habit-list__empty-hint">{HABIT_LIST_TEXT.emptyHint}</p>
      </div>
    );
  }

  return (
    <section className="habit-list" aria-label={HABIT_LIST_TEXT.ariaLabel}>
      {error ? (
        <Notice role="alert" tone="error">
          {error.message}
        </Notice>
      ) : null}
      <ul className="habit-list__items">
        {items.map((habit) => (
          <li
            key={habit.id}
            className={clsx("habit-row", { "habit-row--selected": habit.selected })}
            style={habit.style}
          >
            <HabitTile />
            <button
              type="button"
              className="habit-row__body"
              aria-pressed={habit.selected}
              onClick={() => onSelect(habit.id)}
            >
              <span className="habit-row__name">{habit.name}</span>
              <span className="habit-row__sub">
                {habit.time ? <span>{habit.time}</span> : null}
                <span className="habit-row__streak">
                  {habit.streak > 0 ? <FontAwesomeIcon icon={faFire} /> : null}
                  {habit.streakLabel}
                </span>
              </span>
            </button>
            <HabitCheck
              checked={habit.logged}
              label={habit.checkLabel}
              disabled={isSyncing}
              onToggle={() => onToggle(habit.id)}
            />
          </li>
        ))}
      </ul>
    </section>
  );
};

export default HabitList;
