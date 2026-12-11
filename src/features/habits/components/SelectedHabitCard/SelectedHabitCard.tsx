import { faChartColumn, faTrash } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { Button as SitoButton } from "@sito/ui";
import { useTranslation } from "react-i18next";
import { Link } from "react-router";
import { Button } from "@/shared/components/Button";
import { useTrackFeature } from "@/shared/lib/featureUsage";
import { getHabitRoute } from "@/shared/utils/routes";
import { useSelectedHabit } from "@/features/habits/hooks";
import { HabitTile } from "@/features/habits/components/HabitTile";
import "./styles.css";

/** Side card of Today: the picked habit, its streaks and the main action for the selected day */
const SelectedHabitCard = () => {
  const { t } = useTranslation("habits");
  const { habit, isSyncing, isDeletingHabit, onToggle, onDelete } = useSelectedHabit();
  const track = useTrackFeature();
  if (!habit) return null;

  return (
    <aside className="selected-habit" aria-label={t("selected.ariaLabel")}>
      <div className="selected-habit__head" style={habit.style}>
        <HabitTile name={habit.name} icon={habit.icon} />
        <div className="selected-habit__titles">
          <h2 className="selected-habit__name">{habit.name}</h2>
          <p className="selected-habit__frequency">{habit.frequencyLabel}</p>
        </div>
      </div>
      <dl className="selected-habit__stats">
        <div className="selected-habit__stat">
          <dt className="selected-habit__stat-label">
            {t(habit.isQuit ? "selected.cleanLabel" : "selected.streakLabel", {
              unit: habit.streakUnit,
            })}
          </dt>
          <dd className="selected-habit__stat-value">{habit.streak}</dd>
        </div>
        <div className="selected-habit__stat">
          <dt className="selected-habit__stat-label">{t("selected.bestStreak")}</dt>
          <dd className="selected-habit__stat-value">{habit.bestStreak}</dd>
        </div>
      </dl>
      <div className="selected-habit__actions">
        <Button
          variant={habit.logged || habit.isQuit ? "outlined" : "filled"}
          color={habit.isQuit && !habit.logged ? "error" : habit.logged ? "secondary" : "primary"}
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
          onClick={() => track("habit.open_detail")}
        >
          <FontAwesomeIcon icon={faChartColumn} />
          {t("selected.openDetails")}
        </SitoButton>
        <Button
          variant="outlined"
          color="error"
          className="selected-habit__delete"
          disabled={isSyncing}
          onClick={onDelete}
        >
          <FontAwesomeIcon icon={faTrash} />
          {isDeletingHabit ? t("actions.deleting") : t("selected.delete")}
        </Button>
      </div>
    </aside>
  );
};

export default SelectedHabitCard;
