import { faChevronLeft, faChevronRight, faRotateLeft } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { useTranslation } from "react-i18next";
import { Button, IconButton } from "@/shared/components/Button";
import { DayPanel, MonthGrid } from "@/features/calendar/components";
import { NewHabitFab } from "@/features/habits/components";
import { useCalendarView } from "@/features/calendar/hooks";
import "./styles.css";

/** Calendar: the month on the left, the picked day and its habits on the right */
const Calendar = () => {
  const { t } = useTranslation("calendar");
  const { year, month, monthLabel, onPrev, onNext, onToday } = useCalendarView();

  return (
    <div className="calendar-view">
      <section className="calendar-view__month" aria-label={t("view.monthLabel")}>
        <header className="calendar-view__header">
          <h1 className="calendar-view__title" aria-live="polite">
            {monthLabel}
          </h1>
          <Button
            variant="outlined"
            color="secondary"
            className="calendar-view__today"
            onClick={onToday}
          >
            <FontAwesomeIcon icon={faRotateLeft} />
            {t("view.today")}
          </Button>
          <IconButton color="secondary" aria-label={t("view.previousMonth")} onClick={onPrev}>
            <FontAwesomeIcon icon={faChevronLeft} />
          </IconButton>
          <IconButton color="secondary" aria-label={t("view.nextMonth")} onClick={onNext}>
            <FontAwesomeIcon icon={faChevronRight} />
          </IconButton>
        </header>
        <MonthGrid year={year} month={month} />
      </section>
      <div className="calendar-view__side">
        <DayPanel />
      </div>
      <NewHabitFab />
    </div>
  );
};

export default Calendar;
