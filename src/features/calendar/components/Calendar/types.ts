import type { LogEntry } from "../../../habits/models";

export type CalendarPropsTypes = {
  logs: LogEntry[];
  selectedDate: string;
  onSelectDate: (date: string) => void;
};
