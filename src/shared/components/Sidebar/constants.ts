import type { IconDefinition } from "@fortawesome/fontawesome-svg-core";
import { faCalendarDays, faCircleCheck } from "@fortawesome/free-solid-svg-icons";
import { AppRoute } from "../../utils/routes";

export const SIDEBAR_TEXT = {
  ariaLabel: "Primary navigation",
  home: "Focus Habit, go to Today",
  heading: "Habits",
} as const;

/** Highlight run of the section links (`fluidItem`) */
export const SECTIONS_RUN = "sections";

export const SECTION_LINKS: readonly {
  label: string;
  to: AppRoute;
  icon: IconDefinition;
  end: boolean;
}[] = [
  { label: "Today", to: AppRoute.Home, icon: faCircleCheck, end: true },
  { label: "Calendar", to: AppRoute.Calendar, icon: faCalendarDays, end: false },
];
