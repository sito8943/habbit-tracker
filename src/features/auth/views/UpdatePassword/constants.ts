import { AuthRouteQueryParam } from "../../../../shared/utils/routes";

/** Time to read the success message before leaving the screen */
export const SIGN_OUT_DELAY_MS = 2000;

/** Params that may carry the Supabase access token, by priority */
export const ACCESS_TOKEN_PARAMS: readonly string[] = [
  AuthRouteQueryParam.AccessToken,
  AuthRouteQueryParam.AccessTokenLegacy,
  AuthRouteQueryParam.Token,
];

export const UPDATE_PASSWORD_TEXT = {
  title: "New password",
  password: "New password",
  confirmPassword: "Confirm password",
  submit: "Update password",
  submitting: "Updating...",
  sent: "Password updated. Redirecting...",
  backQuestion: "Changed your mind?",
  backLink: "Back to sign in",
} as const;
