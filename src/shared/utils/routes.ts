export const AppRoute = {
  Home: "/",
  Calendar: "/calendar",
  Categories: "/categories",
  Settings: "/settings",
  HabitDetail: "/habits/:habitId",
  Auth: "/auth",
  Recovery: "/auth/recovery",
  UpdatePassword: "/auth/update-password",
  SignOut: "/sign-out",
  NotFound: "*",
} as const;

export type AppRoute = (typeof AppRoute)[keyof typeof AppRoute];

/** Path params of dynamic routes */
export const RouteParam = {
  HabitId: "habitId",
} as const;

/**
 * @param habitId - server id of the habit
 * @returns path of the habit detail view
 */
export const getHabitRoute = (habitId: number): string =>
  AppRoute.HabitDetail.replace(`:${RouteParam.HabitId}`, String(habitId));

/** Query/hash params that sito-auth recovery links carry */
export const AuthRouteQueryParam = {
  Error: "error",
  ErrorDescription: "error_description",
  AccessToken: "access_token",
  AccessTokenLegacy: "accessToken",
  RefreshToken: "refresh_token",
  Token: "token",
  TokenHash: "token_hash",
  Type: "type",
} as const;

export type AuthRouteQueryParam = (typeof AuthRouteQueryParam)[keyof typeof AuthRouteQueryParam];

/**
 * Router paths are relative to the router basename (Vite BASE_URL)
 * @param route - app route
 * @returns absolute URL of the route on the current origin, including BASE_URL
 */
export const getAbsoluteRoute = (route: string): string => {
  const base = import.meta.env.BASE_URL.replace(/\/+$/, "");
  const path = route === AppRoute.Home ? "/" : route;
  return new URL(`${base}${path}`, window.location.origin).toString();
};
