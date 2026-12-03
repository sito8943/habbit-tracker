const DEFAULT_AUTH_URL = "http://localhost:8081";
const DEFAULT_API_URL = "http://localhost:8085";

const readUrlEnv = (value: string | undefined, fallback: string): string =>
  typeof value === "string" && value.length > 0 ? value : fallback;

export const env = {
  authUrl: readUrlEnv(import.meta.env.VITE_AUTH_URL, DEFAULT_AUTH_URL),
  apiUrl: readUrlEnv(import.meta.env.VITE_API_URL, DEFAULT_API_URL),
} as const;
