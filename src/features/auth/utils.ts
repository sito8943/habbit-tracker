import { isHttpError, NETWORK_ERROR_STATUS } from "../../shared/lib/http";
import { AUTH_ERROR_MESSAGES } from "./constants";

/**
 * @param error - caught value
 * @returns a readable message for the user
 */
export const getAuthErrorMessage = (error: unknown): string => {
  if (isHttpError(error, NETWORK_ERROR_STATUS)) return AUTH_ERROR_MESSAGES.network;
  if (isHttpError(error) && error.message) return error.message;
  return AUTH_ERROR_MESSAGES.unknown;
};
