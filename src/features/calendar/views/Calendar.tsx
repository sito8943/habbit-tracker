import { faChevronLeft, faChevronRight, faRotateLeft } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { Button, IconButton } from "../../../shared/components/Button";
import { DayPanel, MonthGrid } from "../components";
import { useCalendarView } from "../hooks";
import { CALENDAR_VIEW_TEXT } from "./constants";
import "./styles.css";

/** Calendar: the month on the left, the picked day and its habits on the right */
const Calendar = () => {
  const { year, month, monthLabel, onPrev, onNext, onToday } = useCalendarView();

  return (
    <div className="calendar-view">
      <section className="calendar-view__month" aria-label={CALENDAR_VIEW_TEXT.monthLabel}>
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
            {CALENDAR_VIEW_TEXT.today}
          </Button>
          <IconButton
            color="secondary"
            aria-label={CALENDAR_VIEW_TEXT.previousMonth}
            onClick={onPrev}
          >
            <FontAwesomeIcon icon={faChevronLeft} />
          </IconButton>
          <IconButton color="secondary" aria-label={CALENDAR_VIEW_TEXT.nextMonth} onClick={onNext}>
            <FontAwesomeIcon icon={faChevronRight} />
          </IconButton>
        </header>
        <MonthGrid year={year} month={month} />
      </section>
      <div className="calendar-view__side">
        <DayPanel />
      </div>
    </div>
  );
};

export default Calendar;
