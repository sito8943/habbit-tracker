import { faPen, faTrash, faXmark } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import clsx from "clsx";
import { useTranslation } from "react-i18next";
import { Navigate } from "react-router";
import { Skeleton } from "@sito/ui";
import { CategoryChip } from "@/features/categories/components/CategoryChip";
import { BackLink } from "@/shared/components/BackLink";
import { Button } from "@/shared/components/Button";
import { DataStatus } from "@/shared/components/DataStatus";
import { AppRoute } from "@/shared/utils/routes";
import {
  DeleteHabitDialog,
  GoalProgress,
  HabitDialog,
  HabitTile,
  Heatmap,
  PeriodBar,
  WeeklyActivity,
} from "@/features/habits/components";
import { useHabitDetail, WEEKLY_ACTIVITY_WEEKS } from "@/features/habits/hooks";
import "./styles.css";

/** One habit: its last 6 months, weekly activity, streaks, goal and today's action */
const HabitDetail = () => {
  const { t } = useTranslation("habits");
  const {
    habit,
    source,
    notFound,
    isLoading,
    loadError,
    loadErrorId,
    retry,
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
  if (!habit) {
    // The shell (back link) stays; only the box of the habit loads or fails
    return (
      <div className="habit-detail">
        <header className="habit-detail__header">
          <BackLink />
        </header>
        {isLoading || loadError ? (
          <DataStatus
            status={isLoading ? "loading" : "error"}
            loadingLabel={t("detail.loading")}
            skeleton={<Skeleton variant="block" label={t("detail.loading")} />}
            message={t("detail.loadFailed")}
            onRetry={retry}
            errorId={loadErrorId}
          />
        ) : null}
      </div>
    );
  }

  return (
    <div className="habit-detail" style={habit.style}>
      <header className="habit-detail__header">
        <BackLink />
        <div className="habit-detail__identity">
          <HabitTile name={habit.name} icon={habit.icon} className="habit-detail__tile" />
          <div className="habit-detail__titles">
            <h1 className="habit-detail__name">{habit.name}</h1>
            <p className="habit-detail__subtitle">{habit.subtitle}</p>
            {habit.category ? (
              <CategoryChip
                name={habit.category.name}
                icon={habit.category.icon}
                color={habit.category.color}
                className="habit-detail__category"
              />
            ) : null}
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
            {t("detail.edit")}
          </Button>
          <Button
            variant="outlined"
            color="error"
            className="habit-detail__delete"
            onClick={askDelete}
          >
            <FontAwesomeIcon icon={faTrash} />
            {t("detail.delete")}
          </Button>
        </div>
      </header>
      <div className="habit-detail__columns">
        <div className="habit-detail__main">
          <section className="habit-detail__history" aria-labelledby="habit-detail-history">
            <div className="habit-detail__history-head">
              <h2 id="habit-detail-history" className="habit-detail__label">
                {t("detail.history")}
              </h2>
              <span className="habit-detail__completed">{habit.completedLabel}</span>
            </div>
            <Heatmap
              cells={habit.heat}
              ariaLabel={t(habit.isQuit ? "detail.cleanHeatAriaLabel" : "detail.heatAriaLabel")}
              isCompact={true}
            />
          </section>
          <WeeklyActivity
            bars={habit.bars}
            weeks={WEEKLY_ACTIVITY_WEEKS}
            isRelapse={habit.isQuit}
          />
        </div>
        <aside className="habit-detail__side">
          {habit.nextDue ? (
            <div className="habit-detail__info">
              <span className="habit-detail__label">{t("detail.next")}</span>
              <span className="habit-detail__info-value">{habit.nextDue}</span>
            </div>
          ) : null}
          {habit.ending ? (
            <div
              className={clsx("habit-detail__info", {
                "habit-detail__info--ended": habit.ending.isEnded,
              })}
            >
              <span className="habit-detail__label">{habit.ending.label}</span>
              <span className="habit-detail__info-value">{habit.ending.date}</span>
            </div>
          ) : null}
          <dl className="habit-detail__stats" aria-label={t("detail.stats")}>
            <div className="habit-detail__stat">
              <dt className="habit-detail__label">{habit.streakLabel}</dt>
              <dd className="habit-detail__stat-value">{habit.streak}</dd>
              <dd className="habit-detail__stat-caption">{habit.streakUnit}</dd>
            </div>
            <div className="habit-detail__stat">
              <dt className="habit-detail__label">{t("detail.bestStreak")}</dt>
              <dd className="habit-detail__stat-value">{habit.bestStreak}</dd>
              <dd className="habit-detail__stat-caption">{t("detail.bestStreakCaption")}</dd>
            </div>
          </dl>
          {habit.period ? <PeriodBar period={habit.period} /> : null}
          {habit.goal ? <GoalProgress goal={habit.goal} isQuit={habit.isQuit} /> : null}
          <div className="habit-detail__cta">
            <Button
              variant={habit.loggedToday || habit.isQuit ? "outlined" : "filled"}
              color={
                habit.isQuit && !habit.loggedToday
                  ? "error"
                  : habit.loggedToday
                    ? "secondary"
                    : "primary"
              }
              className="habit-detail__action"
              disabled={isSyncing}
              onClick={onToggleToday}
            >
              {habit.isQuit && !habit.loggedToday ? <FontAwesomeIcon icon={faXmark} /> : null}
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
