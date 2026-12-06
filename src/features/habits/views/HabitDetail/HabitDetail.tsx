import { faArrowLeft, faPen, faTrash } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { IconButton } from "@sito/ui";
import { Link, Navigate } from "react-router";
import { Button } from "../../../../shared/components/Button";
import { AppRoute } from "../../../../shared/utils/routes";
import {
  DeleteHabitDialog,
  GoalProgress,
  HabitDialog,
  HabitTile,
  Heatmap,
  WeeklyActivity,
} from "../../components";
import { useHabitDetail, WEEKLY_ACTIVITY_WEEKS } from "../../hooks";
import { HABIT_DETAIL_VIEW_TEXT } from "./constants";
import "./styles.css";

/** One habit: its last 6 months, weekly activity, streaks, goal and today's action */
const HabitDetail = () => {
  const {
    habit,
    source,
    notFound,
    isSyncing,
    isDeletingHabit,
    confirmOpen,
    editOpen,
    openEdit,
    closeEdit,
    onToggleToday,
    askDelete,
    cancelDelete,
    confirmDelete,
  } = useHabitDetail();

  if (notFound) return <Navigate to={AppRoute.Home} replace />;
  if (!habit) return null;

  return (
    <div className="habit-detail" style={habit.style}>
      <header className="habit-detail__header">
        <IconButton
          as={Link}
          to={AppRoute.Home}
          icon={<FontAwesomeIcon icon={faArrowLeft} />}
          aria-label={HABIT_DETAIL_VIEW_TEXT.back}
        />
        <div className="habit-detail__identity">
          <HabitTile className="habit-detail__tile" />
          <div className="habit-detail__titles">
            <h1 className="habit-detail__name">{habit.name}</h1>
            <p className="habit-detail__subtitle">{habit.subtitle}</p>
          </div>
        </div>
        <div className="habit-detail__actions">
          <Button
            variant="outlined"
            color="secondary"
            className="habit-detail__edit"
            onClick={openEdit}
          >
            <FontAwesomeIcon icon={faPen} />
            {HABIT_DETAIL_VIEW_TEXT.edit}
          </Button>
          <Button
            variant="outlined"
            color="error"
            className="habit-detail__delete"
            onClick={askDelete}
          >
            <FontAwesomeIcon icon={faTrash} />
            {HABIT_DETAIL_VIEW_TEXT.delete}
          </Button>
        </div>
      </header>
      <div className="habit-detail__columns">
        <div className="habit-detail__main">
          <section className="habit-detail__history" aria-labelledby="habit-detail-history">
            <div className="habit-detail__history-head">
              <h2 id="habit-detail-history" className="habit-detail__label">
                {HABIT_DETAIL_VIEW_TEXT.history}
              </h2>
              <span className="habit-detail__completed">{habit.completedLabel}</span>
            </div>
            <Heatmap
              cells={habit.heat}
              ariaLabel={HABIT_DETAIL_VIEW_TEXT.heatAriaLabel}
              isCompact={true}
            />
          </section>
          <WeeklyActivity bars={habit.bars} weeks={WEEKLY_ACTIVITY_WEEKS} />
        </div>
        <aside className="habit-detail__side">
          <dl className="habit-detail__stats" aria-label={HABIT_DETAIL_VIEW_TEXT.stats}>
            <div className="habit-detail__stat">
              <dt className="habit-detail__label">{HABIT_DETAIL_VIEW_TEXT.streak}</dt>
              <dd className="habit-detail__stat-value">{habit.streak}</dd>
              <dd className="habit-detail__stat-caption">{habit.streakUnit}</dd>
            </div>
            <div className="habit-detail__stat">
              <dt className="habit-detail__label">{HABIT_DETAIL_VIEW_TEXT.bestStreak}</dt>
              <dd className="habit-detail__stat-value">{habit.bestStreak}</dd>
              <dd className="habit-detail__stat-caption">
                {HABIT_DETAIL_VIEW_TEXT.bestStreakCaption}
              </dd>
            </div>
          </dl>
          {habit.goal ? <GoalProgress goal={habit.goal} /> : null}
          <div className="habit-detail__cta">
            <Button
              variant={habit.loggedToday ? "outlined" : "filled"}
              color={habit.loggedToday ? "secondary" : "primary"}
              className="habit-detail__action"
              disabled={isSyncing}
              onClick={onToggleToday}
            >
              {habit.actionLabel}
            </Button>
          </div>
        </aside>
      </div>
      <HabitDialog open={editOpen} habit={source} onClose={closeEdit} />
      <DeleteHabitDialog
        open={confirmOpen}
        habitName={habit.name}
        isDeleting={isDeletingHabit}
        onCancel={cancelDelete}
        onConfirm={confirmDelete}
      />
    </div>
  );
};

export default HabitDetail;
