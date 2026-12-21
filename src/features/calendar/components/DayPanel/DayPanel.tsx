import { useTranslation } from "react-i18next";
import { DataStatus } from "@/shared/components/DataStatus";
import { Notice } from "@/shared/components/Notice";
import { RowsSkeleton } from "@/shared/components/RowsSkeleton";
import { HabitCheck, HabitTile } from "@/features/habits/components";
import { useDayPanel } from "@/features/calendar/hooks";
import "./styles.css";

/** The selected day: how much got done, and its habits to check or uncheck */
const DayPanel = () => {
  const { t } = useTranslation("calendar");
  const {
    weekday,
    dateLabel,
    done,
    total,
    summary,
    habits,
    isPast,
    error,
    isLoading,
    loadError,
    loadErrorId,
    retry,
    isSyncing,
    onToggle,
  } = useDayPanel();

  return (
    <aside className="day-panel" aria-label={t("panel.ariaLabel")}>
      <div className="day-panel__titles">
        <span className="day-panel__weekday">{weekday}</span>
        <h2 className="day-panel__date">{dateLabel}</h2>
      </div>
      {isLoading || loadError ? (
        <DataStatus
          status={isLoading ? "loading" : "error"}
          loadingLabel={t("panel.loading")}
          skeleton={<RowsSkeleton count={3} label={t("panel.loading")} />}
          message={t("panel.loadFailed")}
          onRetry={retry}
          errorId={loadErrorId}
        />
      ) : (
        <div className="day-panel__stat">
          <span className="day-panel__count">
            {done}/{total}
          </span>
          <span className="day-panel__summary">{summary}</span>
        </div>
      )}
      {/* A failed load is already told by the box above; the notice is for failed actions */}
      {error && !loadError ? (
        <Notice role="alert" tone="error">
          {error.message}
        </Notice>
      ) : null}
      {habits.length > 0 ? (
        <ul className="day-panel__habits" aria-label={t("panel.habitsLabel")}>
          {habits.map((habit) => (
            <li key={habit.id} className="day-panel__habit" style={habit.style}>
              <HabitTile name={habit.name} icon={habit.icon} />
              <span className="day-panel__name">{habit.name}</span>
              <HabitCheck
                checked={habit.logged}
                relapse={habit.isQuit}
                label={habit.checkLabel}
                disabled={isSyncing}
                onToggle={() => onToggle(habit.id)}
              />
            </li>
          ))}
        </ul>
      ) : null}
      {isPast && habits.length > 0 ? (
        <p className="day-panel__note">{t("panel.pastNote")}</p>
      ) : null}
    </aside>
  );
};

export default DayPanel;
