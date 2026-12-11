import {
  faCheck,
  faChartColumn,
  faFire,
  faShieldHalved,
  faXmark,
} from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import clsx from "clsx";
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router";
import { HabitTile } from "@/features/habits/components/HabitTile";
import { IconButton } from "@/shared/components/Button";
import { useTrackFeature } from "@/shared/lib/featureUsage";
import { getHabitRoute } from "@/shared/utils/routes";
import type { HabitCardProps } from "./types";
import "./styles.css";

/**
 * One habit of the grid: the whole card is the check (a checkbox, like the row's), so tapping it
 * logs the day. The details button is a sibling laid over the corner, not inside the toggle
 * (a button cannot hold a button). Focusing the card picks it for the side card.
 */
const HabitCard = ({ habit, other, disabled, onSelect, onToggle }: HabitCardProps) => {
  const { t } = useTranslation("habits");
  const navigate = useNavigate();
  const track = useTrackFeature();

  return (
    <li
      data-habit-id={habit.id}
      className={clsx("habit-card", {
        "habit-card--selected": habit.selected,
        "habit-card--other": other,
        "habit-card--done": habit.logged,
        "habit-card--relapse": habit.isQuit,
      })}
      style={habit.style}
    >
      <button
        type="button"
        role="checkbox"
        className="habit-card__toggle"
        aria-checked={habit.logged}
        aria-label={habit.checkLabel}
        disabled={disabled}
        onFocus={() => onSelect(habit.id)}
        onClick={() => {
          // Safari does not focus a button on click: pick it here too
          onSelect(habit.id);
          onToggle(habit.id);
        }}
      >
        <span className="habit-card__top">
          <HabitTile name={habit.name} icon={habit.icon} />
          <span className="habit-card__state" aria-hidden="true">
            <FontAwesomeIcon
              icon={habit.isQuit ? (habit.logged ? faXmark : faShieldHalved) : faCheck}
              className="habit-card__state-icon"
            />
          </span>
        </span>
        <span className="habit-card__name">{habit.name}</span>
        <span className="habit-card__sub">
          {habit.time ? <span>{habit.time}</span> : null}
          {habit.periodLabel ? (
            <span className="habit-card__period">{habit.periodLabel}</span>
          ) : null}
          <span className="habit-card__streak">
            {habit.isQuit ? (
              <FontAwesomeIcon icon={faShieldHalved} />
            ) : habit.streak > 0 ? (
              <FontAwesomeIcon icon={faFire} />
            ) : null}
            {habit.streakLabel}
          </span>
        </span>
      </button>
      <IconButton
        color="secondary"
        className="habit-card__details"
        aria-label={t("list.openDetails", { name: habit.name })}
        title={t("selected.openDetails")}
        onClick={() => {
          navigate(getHabitRoute(habit.id));
          track("habit.open_detail");
        }}
      >
        <FontAwesomeIcon icon={faChartColumn} />
      </IconButton>
    </li>
  );
};

export default HabitCard;
