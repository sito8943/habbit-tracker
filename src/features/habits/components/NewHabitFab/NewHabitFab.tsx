import { faPlus } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { Button } from "../../../../shared/components/Button";
import { NEW_HABIT_FAB_TEXT } from "./constants";
import type { NewHabitFabProps } from "./types";
import "./styles.css";

/** Floating button that opens the new habit dialog; icon only on narrow screens */
const NewHabitFab = ({ onClick }: NewHabitFabProps) => (
  <Button
    variant="filled"
    color="primary"
    className="new-habit-fab"
    aria-label={NEW_HABIT_FAB_TEXT.label}
    onClick={onClick}
  >
    <FontAwesomeIcon icon={faPlus} />
    <span className="new-habit-fab__label">{NEW_HABIT_FAB_TEXT.label}</span>
  </Button>
);

export default NewHabitFab;
