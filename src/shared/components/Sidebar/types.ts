import type { IconDefinition } from "@fortawesome/fontawesome-svg-core";
import type { ParseKeys } from "i18next";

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
};

export type SidebarNavItemProps = {
  item: SidebarItem;
  collapsed: boolean;
  onNavigate?: () => void;
};
