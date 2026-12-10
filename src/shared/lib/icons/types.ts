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

/** An icon to show in a picker: its name and definition */
export type FaIconResult = {
  name: string;
  icon: IconDefinition;
};

/** One icon of the full catalog: Font Awesome name and English search terms */
export type FullCatalogEntry = readonly [name: string, terms: string];
