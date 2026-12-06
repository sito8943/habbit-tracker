import { faPlus } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { useTranslation } from "react-i18next";
import { Button } from "../../../../shared/components/Button";
import type { NewHabitFabProps } from "./types";
import "./styles.css";

/** Floating button that opens the new habit dialog; icon only on narrow screens */
const NewHabitFab = ({ onClick }: NewHabitFabProps) => {
  const { t } = useTranslation("habits");

  return (
    <Button
      variant="filled"
      color="primary"
      className="new-habit-fab"
      aria-label={t("fab.label")}
      onClick={onClick}
    >
      <FontAwesomeIcon icon={faPlus} />
      <span className="new-habit-fab__label">{t("fab.label")}</span>
    </Button>
  );
};

export default NewHabitFab;
