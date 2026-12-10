import { expectArray, expectRecord, readNumber } from "@/shared/lib/api/validation";
import type { Page } from "./types";

/**
 * @param value - raw response body of a paged GET
 * @param parseItem - validates one item
 * @param label - what is being read, for error messages
 * @returns the validated page
 */
export const parsePage = <T>(
  value: unknown,
  parseItem: (item: unknown) => T,
  label: string
): Page<T> => {
  const record = expectRecord(value, `${label} page`);
  return {
    items: expectArray(record.items, `${label} page items`).map(parseItem),
    page: readNumber(record, "page", `${label} page`),
    size: readNumber(record, "size", `${label} page`),
    totalItems: readNumber(record, "totalItems", `${label} page`),
    totalPages: readNumber(record, "totalPages", `${label} page`),
  };
};
