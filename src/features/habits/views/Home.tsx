import { faKeyboard, faRotateLeft } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { useCallback, useState } from "react";
import { useTranslation } from "react-i18next";
import { Button, IconButton } from "@/shared/components/Button";
import { useTrackFeature } from "@/shared/lib/featureUsage";
import {
  DayCelebration,
  DayStrip,
  HabitList,
  NewHabitFab,
  ProgressSummary,
  ProgressSummarySkeleton,
  SelectedHabitCard,
  SelectedHabitSkeleton,
  ShortcutsDialog,
} from "@/features/habits/components";
import {
  HELP_COMBO,
  HELP_KEYSHORTCUTS,
  useTodayShortcuts,
  useTodayView,
} from "@/features/habits/hooks";
import "./styles.css";

/** Today: the week strip and progress on top, habits on the left, the picked habit on the right */
const Home = () => {
  const { t } = useTranslation("habits");
  const { greeting, dateLabel, isToday, backToToday, hasHabits, isLoading } = useTodayView();

  const [newOpen, setNewOpen] = useState(false);
  const track = useTrackFeature();
  const [helpOpen, setHelpOpen] = useState(false);
  const openNew = useCallback(() => setNewOpen(true), []);
  const openHelp = useCallback(() => {
    setHelpOpen(true);
    track("shortcuts.open_help");
  }, [track]);
  useTodayShortcuts({ onNewHabit: openNew, onHelp: openHelp });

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
        <IconButton
          color="secondary"
          className="today__shortcuts"
          aria-label={t("shortcuts.button")}
          aria-keyshortcuts={HELP_KEYSHORTCUTS}
          title={`${t("shortcuts.button")} (${HELP_COMBO})`}
          onClick={openHelp}
        >
          <FontAwesomeIcon icon={faKeyboard} />
        </IconButton>
      </header>
      <div className="today__columns">
        <div className="today__main">
          {hasHabits ? <ProgressSummary /> : isLoading ? <ProgressSummarySkeleton /> : null}
          <HabitList onNewHabit={openNew} />
        </div>
        {/* While loading, the side column is already there so the list keeps its width on load */}
        {hasHabits || isLoading ? (
          <div className="today__side">
            {hasHabits ? <SelectedHabitCard /> : <SelectedHabitSkeleton />}
          </div>
        ) : null}
      </div>
      <NewHabitFab open={newOpen} onOpenChange={setNewOpen} />
      <ShortcutsDialog open={helpOpen} onClose={() => setHelpOpen(false)} />
      <DayCelebration />
    </div>
  );
};

export default Home;
