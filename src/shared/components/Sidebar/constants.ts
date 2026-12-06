import { faCalendarDays, faCircleCheck } from "@fortawesome/free-solid-svg-icons";
import { AppRoute } from "../../utils/routes";

/** Highlight run of the section links (`fluidItem`) */
export const SECTIONS_RUN = "sections";

/** Translation keys (`common`) of the section labels */
export const SECTION_LINKS = [
  { labelKey: "sidebar.sections.today", to: AppRoute.Home, icon: faCircleCheck, end: true },
  {
    labelKey: "sidebar.sections.calendar",
    to: AppRoute.Calendar,
    icon: faCalendarDays,
    end: false,
  },
] as const;
