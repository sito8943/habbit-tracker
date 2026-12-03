import { ApiValidationError } from "./ApiValidationError";

export type JsonRecord = Record<string, unknown>;

export const isRecord = (value: unknown): value is JsonRecord =>
  typeof value === "object" && value !== null && !Array.isArray(value);

/**
 * @param value - candidate value
 * @param label - what is being read, for the error message
 * @returns the value as a record
 * @throws ApiValidationError when it is not an object
 */
export const expectRecord = (value: unknown, label: string): JsonRecord => {
  if (!isRecord(value)) throw new ApiValidationError(`Invalid ${label}: expected an object`);
  return value;
};

/**
 * @param value - candidate value
 * @param label - what is being read, for the error message
 * @returns the value as an array
 * @throws ApiValidationError when it is not an array
 */
export const expectArray = (value: unknown, label: string): unknown[] => {
  if (!Array.isArray(value)) throw new ApiValidationError(`Invalid ${label}: expected an array`);
  return value;
};

export const readString = (record: JsonRecord, key: string, label: string): string => {
  const value = record[key];
  if (typeof value !== "string") {
    throw new ApiValidationError(`Invalid ${label}: "${key}" must be a string`);
  }
  return value;
};

export const readOptionalString = (
  record: JsonRecord,
  key: string,
  label: string
): string | undefined => {
  const value = record[key];
  if (value === undefined || value === null) return undefined;
  return readString(record, key, label);
};

export const readNumber = (record: JsonRecord, key: string, label: string): number => {
  const value = record[key];
  if (typeof value !== "number" || !Number.isFinite(value)) {
    throw new ApiValidationError(`Invalid ${label}: "${key}" must be a number`);
  }
  return value;
};

export const readOptionalNumber = (
  record: JsonRecord,
  key: string,
  label: string
): number | undefined => {
  const value = record[key];
  if (value === undefined || value === null) return undefined;
  return readNumber(record, key, label);
};

/**
 * @param record - parsed object
 * @param key - field holding one of the allowed values
 * @param allowed - allowed values
 * @param label - what is being read, for the error message
 * @returns the value, typed as one of the allowed ones
 */
export const readOneOf = <T extends string>(
  record: JsonRecord,
  key: string,
  allowed: readonly T[],
  label: string
): T => {
  const value = record[key];
  const match = allowed.find((candidate) => candidate === value);
  if (match === undefined) {
    throw new ApiValidationError(`Invalid ${label}: "${key}" must be one of ${allowed.join(", ")}`);
  }
  return match;
};

/**
 * @param value - raw response of a batch create
 * @param label - what is being read, for the error message
 * @returns the ids, in request order
 */
export const parseIdList = (value: unknown, label: string): number[] =>
  expectArray(value, `${label} ids`).map((id) => {
    if (typeof id !== "number" || !Number.isFinite(id)) {
      throw new ApiValidationError(`Invalid ${label} ids: expected numbers`);
    }
    return id;
  });
