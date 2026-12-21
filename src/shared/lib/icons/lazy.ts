import type { IconDefinition } from "@fortawesome/free-solid-svg-icons";
import type { FullCatalogEntry } from "./types";

let definitions: ReadonlyMap<string, IconDefinition> | null = null;
let definitionsLoading: Promise<ReadonlyMap<string, IconDefinition>> | null = null;
let catalog: Promise<readonly FullCatalogEntry[]> | null = null;

const isDefinition = (value: unknown): value is IconDefinition =>
  typeof value === "object" &&
  value !== null &&
  typeof (value as IconDefinition).iconName === "string" &&
  Array.isArray((value as IconDefinition).icon);

/**
 * Loads every Font Awesome solid icon in its own chunk, once.
 * @returns the definitions by Font Awesome name (empty when the chunk fails to load)
 */
export const loadFaDefinitions = (): Promise<ReadonlyMap<string, IconDefinition>> => {
  definitionsLoading ??= import("@fortawesome/free-solid-svg-icons")
    .then((module) => {
      const map = new Map<string, IconDefinition>();
      for (const value of Object.values(module)) {
        if (isDefinition(value)) map.set(value.iconName, value);
      }
      definitions = map;
      return map;
    })
    .catch((error: unknown) => {
      console.error("Could not load the Font Awesome icon set", error);
      // Try again the next time something asks
      definitionsLoading = null;
      return new Map<string, IconDefinition>();
    });
  return definitionsLoading;
};

/** Loads names and English search terms of the full catalog (own chunk), once */
export const loadFullCatalog = (): Promise<readonly FullCatalogEntry[]> => {
  catalog ??= import("./catalog.json")
    .then((module) => module.default as unknown as readonly FullCatalogEntry[])
    .catch((error: unknown) => {
      console.error("Could not load the icon catalog", error);
      catalog = null;
      return [];
    });
  return catalog;
};

/** @returns the definition when the full set has loaded and has that name */
export const getLoadedFaIcon = (name: string): IconDefinition | undefined => definitions?.get(name);
