import type { TFunction } from "i18next";
import { isHttpError, NETWORK_ERROR_STATUS } from "../../shared/lib/http";

/**
 * @param error - caught value
 * @param t - `auth` translator
 * @returns a readable message for the user (server messages pass through)
 */
export const getAuthErrorMessage = (error: unknown, t: TFunction<"auth">): string => {
  if (isHttpError(error, NETWORK_ERROR_STATUS)) return t("errors.network");
  if (isHttpError(error) && error.message) return error.message;
  return t("errors.unknown");
};
