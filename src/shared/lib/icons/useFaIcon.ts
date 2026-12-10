import type { IconDefinition } from "@fortawesome/free-solid-svg-icons";
import { useEffect, useState } from "react";
import { getLoadedFaIcon, loadFaDefinitions } from "./lazy";
import { getFaIcon } from "./utils";

/**
 * @param name - Font Awesome name; none = no icon
 * @returns the icon at once when it is in the curated catalog (or the full set already loaded),
 * undefined while the full set loads and for names it does not have: show a fallback meanwhile
 */
export const useFaIcon = (name: string | null | undefined): IconDefinition | undefined => {
  const [, setLoadedCount] = useState(0);
  const found = name ? (getFaIcon(name) ?? getLoadedFaIcon(name)) : undefined;
  const needsLoad = Boolean(name) && found === undefined;

  useEffect(() => {
    if (!needsLoad) return;
    let active = true;
    void loadFaDefinitions().then(() => {
      if (active) setLoadedCount((count) => count + 1);
    });
    return () => {
      active = false;
    };
  }, [needsLoad, name]);

  return found;
};
