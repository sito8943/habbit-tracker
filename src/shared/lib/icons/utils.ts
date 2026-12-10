import type { IconDefinition } from "@fortawesome/free-solid-svg-icons";
import { FA_ICONS } from "./constants";
import type { FaIconEntry } from "./types";

const ICONS_BY_NAME: ReadonlyMap<string, FaIconEntry> = new Map(
  FA_ICONS.map((entry) => [entry.name, entry])
);

/** @returns the text in lower case without accents */
export const foldText = (text: string): string =>
  text
    .toLowerCase()
    .normalize("NFD")
    .replace(/\p{Mn}+/gu, "");

/** @returns the icon for a Font Awesome name, or undefined when the catalog does not have it */
export const getFaIcon = (name: string | null | undefined): IconDefinition | undefined =>
  name ? ICONS_BY_NAME.get(name)?.icon : undefined;

/**
 * @param query - words to look for; case and accents are ignored
 * @returns the icons whose name or terms (English and Spanish) contain every word, name matches
 * first; the whole catalog in its order for a blank query
 */
export const searchFaIcons = (query: string): readonly FaIconEntry[] => {
  const words = foldText(query).split(/\s+/).filter(Boolean);
  if (words.length === 0) return FA_ICONS;
  const matches = FA_ICONS.filter((entry) => {
    const haystack = `${entry.name} ${entry.terms} ${entry.termsEs}`;
    return words.every((word) => haystack.includes(word));
  });
  const byName = (entry: FaIconEntry) => (entry.name.startsWith(words[0]) ? 0 : 1);
  return matches.sort((a, b) => byName(a) - byName(b));
};
