const DEFAULT_AUTH_URL = "http://localhost:8081";
const DEFAULT_API_URL = "http://localhost:8085";

const readUrlEnv = (value: string | undefined, fallback: string): string =>
  typeof value === "string" && value.length > 0 ? value : fallback;

export const env = {
  authUrl: readUrlEnv(import.meta.env.VITE_AUTH_URL, DEFAULT_AUTH_URL),
  apiUrl: readUrlEnv(import.meta.env.VITE_API_URL, DEFAULT_API_URL),
  /** sito-feature-usage endpoint; empty = anonymous usage tracking off (dev, tests) */
  usageUrl: import.meta.env.VITE_USAGE_URL ?? "",
  /** Public app key of sito-feature-usage */
  usageKey: import.meta.env.VITE_USAGE_KEY ?? "",
} as const;
