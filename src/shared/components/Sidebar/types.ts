import type { IconDefinition } from "@fortawesome/fontawesome-svg-core";
import type { ParseKeys } from "i18next";
import type { FocusHabitFeature } from "@/shared/lib/featureUsage";

export type SidebarProps = {
  /** Called when a link is followed: closes the mobile drawer */
  onNavigate?: () => void;
};

/** A sidebar row: `labelKey` is a `common` translation key */
export type SidebarItem = {
  id: string;
  labelKey: ParseKeys<"common">;
  icon: IconDefinition;
  route: string;
  end?: boolean;
  /** Usage feature counted when the row is followed */
  feature?: FocusHabitFeature;
};

export type SidebarNavItemProps = {
  item: SidebarItem;
  collapsed: boolean;
  onNavigate?: () => void;
};
