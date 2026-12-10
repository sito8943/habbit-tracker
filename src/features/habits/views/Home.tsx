import { faRotateLeft } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { useTranslation } from "react-i18next";
import { Button } from "@/shared/components/Button";
import {
  DayStrip,
  HabitDialog,
  HabitList,
  NewHabitFab,
  ProgressSummary,
  SelectedHabitCard,
} from "@/features/habits/components";
import { useTodayView } from "@/features/habits/hooks";
import "./styles.css";

/** Today: the week strip and progress on top, habits on the left, the picked habit on the right */
const Home = () => {
  const { t } = useTranslation("habits");
  const {
    greeting,
    dateLabel,
    isToday,
    backToToday,
    isEmpty,
    newHabitOpen,
    openNewHabit,
    closeNewHabit,
  } = useTodayView();

  return (
    <div className="today">
      <header className="today__header">
        <div className="today__titles">
          <h1 className="today__title">{greeting}</h1>
          <p className="today__date">{dateLabel}</p>
        </div>
        {isToday ? null : (
          <Button
            variant="outlined"
            color="secondary"
            className="today__back"
            onClick={backToToday}
          >
            <FontAwesomeIcon icon={faRotateLeft} />
            {t("today.backToToday")}
          </Button>
        )}
        <DayStrip />
      </header>
      <div className="today__columns">
        <div className="today__main">
          {isEmpty ? null : <ProgressSummary />}
          <HabitList />
        </div>
        {isEmpty ? null : (
          <div className="today__side">
            <SelectedHabitCard />
          </div>
        )}
      </div>
      <NewHabitFab onClick={openNewHabit} />
      <HabitDialog open={newHabitOpen} onClose={closeNewHabit} />
    </div>
  );
};

export default Home;
