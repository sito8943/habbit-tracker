import { useEffect, useMemo, useState } from "react";
import { loadFaDefinitions, loadFullCatalog } from "./lazy";
import type { FaIconResult, FullCatalogEntry } from "./types";
import { FA_ICONS } from "./constants";
import { searchFaIcons, searchFullCatalog } from "./utils";

/** Most icons a search lists */
export const SEARCH_LIMIT = 120;

type FullCatalog = {
  entries: readonly FullCatalogEntry[];
  definitions: Awaited<ReturnType<typeof loadFaDefinitions>>;
};

const curated = (): FaIconResult[] => FA_ICONS.map(({ name, icon }) => ({ name, icon }));

/**
 * @param query - words to look for
 * @returns the curated icons for a blank query; otherwise the curated matches first and then the
 * rest of the full catalog once it has loaded (`isLoading` until then)
 */
export const useFaIconSearch = (
  query: string
): { results: readonly FaIconResult[]; isLoading: boolean } => {
  const searching = query.trim() !== "";
  const [full, setFull] = useState<FullCatalog | null>(null);

  useEffect(() => {
    if (!searching || full) return;
    let active = true;
    void Promise.all([loadFullCatalog(), loadFaDefinitions()]).then(([entries, definitions]) => {
      if (active) setFull({ entries, definitions });
    });
    return () => {
      active = false;
    };
  }, [searching, full]);

  const results = useMemo<readonly FaIconResult[]>(() => {
    if (!searching) return curated();
    const matches: FaIconResult[] = searchFaIcons(query).map(({ name, icon }) => ({ name, icon }));
    if (!full) return matches;
    const seen = new Set(matches.map((match) => match.name));
    for (const name of searchFullCatalog(query, full.entries)) {
      if (matches.length >= SEARCH_LIMIT) break;
      const icon = full.definitions.get(name);
      if (icon && !seen.has(name)) matches.push({ name, icon });
    }
    return matches;
  }, [searching, query, full]);

  return { results, isLoading: searching && !full };
};
