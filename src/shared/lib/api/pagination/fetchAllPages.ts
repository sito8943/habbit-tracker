import type { HttpClient } from "@sito/app-core";
import { MAX_PAGE_SIZE, MAX_PAGES } from "./constants";
import type { FetchAllPagesOptions } from "./types";
import { parsePage } from "./utils";

/**
 * Reads every page of a paged GET endpoint.
 * @param http - client bound to the API
 * @param options - path, item parser and query
 * @returns all validated items, in server order
 */
export const fetchAllPages = async <T>(
  http: HttpClient,
  { path, parseItem, query, pageSize = MAX_PAGE_SIZE }: FetchAllPagesOptions<T>
): Promise<T[]> => {
  const items: T[] = [];
  let page = 0;
  let totalPages = 1;

  while (page < totalPages && page < MAX_PAGES) {
    const body = await http.get<unknown>(path, { query: { ...query, page, size: pageSize } });
    const parsed = parsePage(body, parseItem, path);
    items.push(...parsed.items);
    totalPages = parsed.totalPages;
    page += 1;
  }

  return items;
};
