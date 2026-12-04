import { faCheck } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import type { HabitCheckProps } from "./types";
import "./styles.css";

/** Round check in the habit color (reads `--habit-color` from a parent); filled when logged */
const HabitCheck = ({ checked, label, disabled, onToggle }: HabitCheckProps) => (
  <button
    type="button"
    role="checkbox"
    className="habit-check"
    aria-checked={checked}
    aria-label={label}
    disabled={disabled}
    onClick={onToggle}
  >
    <FontAwesomeIcon icon={faCheck} className="habit-check__icon" />
  </button>
);

export default HabitCheck;
