import { faFire, faShieldHalved } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import clsx from "clsx";
import { CategoryChip } from "@/features/categories/components/CategoryChip";
import { HabitCheck } from "@/features/habits/components/HabitCheck";
import { HabitTile } from "@/features/habits/components/HabitTile";
import type { HabitRowProps } from "./types";

/** One habit of the list: pick it to see it in the side card, check it to log the day */
const HabitRow = ({ habit, showCategory, other, disabled, onSelect, onToggle }: HabitRowProps) => (
  <li
    data-habit-id={habit.id}
    className={clsx("habit-row", {
      "habit-row--selected": habit.selected,
      "habit-row--other": other,
    })}
    style={habit.style}
  >
    <HabitTile name={habit.name} icon={habit.icon} />
    <button
      type="button"
      className="habit-row__body"
      aria-pressed={habit.selected}
      onClick={() => onSelect(habit.id)}
    >
      <span className="habit-row__name">{habit.name}</span>
      <span className="habit-row__sub">
        {habit.time ? <span>{habit.time}</span> : null}
        {showCategory && habit.category ? (
          <CategoryChip
            name={habit.category.name}
            icon={habit.category.icon}
            color={habit.category.color}
          />
        ) : null}
        {habit.periodLabel ? <span className="habit-row__period">{habit.periodLabel}</span> : null}
        <span className="habit-row__streak">
          {habit.isQuit ? (
            <FontAwesomeIcon icon={faShieldHalved} />
          ) : habit.streak > 0 ? (
            <FontAwesomeIcon icon={faFire} />
          ) : null}
          {habit.streakLabel}
        </span>
      </span>
    </button>
    <HabitCheck
      checked={habit.logged}
      relapse={habit.isQuit}
      label={habit.checkLabel}
      disabled={disabled}
      onToggle={() => onToggle(habit.id)}
    />
  </li>
);

export default HabitRow;
