import type { IconDefinition } from "@fortawesome/free-solid-svg-icons";
import { getFaIcon } from "@/shared/lib/icons";

/** @returns the icon for a Font Awesome name, or undefined when the shared catalog lacks it */
export const getCategoryIcon = (icon: string | undefined): IconDefinition | undefined =>
  getFaIcon(icon);

/** @returns the first letter, upper case ("?" for a blank name) */
export const getInitial = (name: string): string => {
  const [first] = Array.from(name.trim());
  return first ? first.toUpperCase() : "?";
};
