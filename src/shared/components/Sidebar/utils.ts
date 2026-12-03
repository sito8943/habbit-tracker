import clsx from "clsx";

export const getNavLinkClass = ({ isActive }: { isActive: boolean }): string =>
  clsx("sidebar__item", { "sidebar__item--active": isActive });
