import type { QueryParams } from "@sito/app-core";

export interface Page<T> {
  items: T[];
  page: number;
  size: number;
  totalItems: number;
  totalPages: number;
}

export interface FetchAllPagesOptions<T> {
  path: string;
  parseItem: (value: unknown) => T;
  /** Extra query params, e.g. `updatedSince` */
  query?: QueryParams;
  pageSize?: number;
}
