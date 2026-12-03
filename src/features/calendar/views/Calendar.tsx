import { Calendar as CalendarView } from "../components";
import { useCalendarView } from "../hooks";
import { CALENDAR_VIEW_TEXT } from "./constants";
import "./styles.css";

const Calendar = () => {
  const { logs, selectedDate, onSelectDate } = useCalendarView();

  return (
    <div className="calendar-view">
      <h1 className="calendar-view__title">{CALENDAR_VIEW_TEXT.title}</h1>
      <CalendarView logs={logs} selectedDate={selectedDate} onSelectDate={onSelectDate} />
    </div>
  );
};

export default Calendar;
