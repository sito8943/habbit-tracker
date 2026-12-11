import {
  faArrowRightFromBracket,
  faArrowRightToBracket,
  faCalendarDays,
  faCircleCheck,
  faGear,
  faTags,
} from "@fortawesome/free-solid-svg-icons";
import { AppRoute } from "@/shared/utils/routes";
import type { SidebarItem } from "./types";

export const SIDEBAR_ITEMS: SidebarItem[] = [
  {
    id: "today",
    labelKey: "sidebar.sections.today",
    icon: faCircleCheck,
    route: AppRoute.Home,
    end: true,
  },
  {
    id: "calendar",
    labelKey: "sidebar.sections.calendar",
    icon: faCalendarDays,
    route: AppRoute.Calendar,
  },
  {
    id: "categories",
    labelKey: "sidebar.sections.categories",
    icon: faTags,
    route: AppRoute.Categories,
  },
];

export const SETTINGS_ITEM: SidebarItem = {
  id: "settings",
  labelKey: "sidebar.settings",
  icon: faGear,
  route: AppRoute.Settings,
};

export const SIGN_OUT_ITEM: SidebarItem = {
  id: "sign-out",
  labelKey: "account.signOut",
  icon: faArrowRightFromBracket,
  route: AppRoute.SignOut,
  feature: "auth.sign_out",
};

/** A guest leaves guest mode through the same route (the habits stay in this browser) */
export const SIGN_IN_ITEM: SidebarItem = {
  id: "sign-in",
  labelKey: "account.signIn",
  icon: faArrowRightToBracket,
  route: AppRoute.SignOut,
  feature: "auth.sign_in_from_guest",
};
