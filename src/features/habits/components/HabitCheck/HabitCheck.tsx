import { faCheck, faShieldHalved, faXmark } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import clsx from "clsx";
import type { HabitCheckProps } from "./types";
import "./styles.css";

/**
 * Round check in the habit color (reads `--habit-color` from a parent); filled when logged.
 * For a quit habit (`relapse`) the log is a relapse: a shield while clean, a red cross once logged.
 */
const HabitCheck = ({ checked, label, disabled, relapse = false, onToggle }: HabitCheckProps) => (
  <button
    type="button"
    role="checkbox"
    className={clsx("habit-check", { "habit-check--relapse": relapse })}
    aria-checked={checked}
    aria-label={label}
    disabled={disabled}
    onClick={onToggle}
  >
    <FontAwesomeIcon
      icon={relapse ? (checked ? faXmark : faShieldHalved) : faCheck}
      className="habit-check__icon"
    />
  </button>
);

export default HabitCheck;
