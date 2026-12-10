import type { IconDefinition } from "@fortawesome/free-solid-svg-icons";
import { CATEGORY_ICONS } from "./constants";

/** @returns the icon for a Font Awesome name, or undefined when it is not one we ship */
export const getCategoryIcon = (icon: string | undefined): IconDefinition | undefined =>
  icon === undefined ? undefined : CATEGORY_ICONS[icon];

/** @returns the first letter, upper case ("?" for a blank name) */
export const getInitial = (name: string): string => {
  const [first] = Array.from(name.trim());
  return first ? first.toUpperCase() : "?";
};
