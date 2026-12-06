import { AuthRouteQueryParam } from "../../../../shared/utils/routes";

/** Time to read the success message before leaving the screen */
export const SIGN_OUT_DELAY_MS = 2000;

/** Params that may carry the access token, by priority */
export const ACCESS_TOKEN_PARAMS: readonly string[] = [
  AuthRouteQueryParam.AccessToken,
  AuthRouteQueryParam.AccessTokenLegacy,
  AuthRouteQueryParam.Token,
];
