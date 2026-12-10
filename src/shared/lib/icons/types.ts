import type { IconDefinition } from "@fortawesome/free-solid-svg-icons";

/** One icon of the catalog */
export type FaIconEntry = {
  /** Font Awesome name (kebab-case), as stored in the sync API */
  name: string;
  icon: IconDefinition;
  /** English search terms */
  terms: string;
  /** Spanish search terms (no accents) */
  termsEs: string;
};
