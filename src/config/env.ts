const readRequiredEnv = (keys: Array<keyof ImportMetaEnv>): string => {
  for (const key of keys) {
    const value = import.meta.env[key];
    if (typeof value === "string" && value.length > 0) {
      return value;
    }
  }

  throw new Error(`Missing required environment variable. Tried: ${keys.join(", ")}`);
};

const DEFAULT_AUTH_URL = "http://localhost:8081";
const DEFAULT_API_URL = "http://localhost:8085";

const readUrlEnv = (value: string | undefined, fallback: string): string =>
  typeof value === "string" && value.length > 0 ? value : fallback;

export const env = {
  authUrl: readUrlEnv(import.meta.env.VITE_AUTH_URL, DEFAULT_AUTH_URL),
  apiUrl: readUrlEnv(import.meta.env.VITE_API_URL, DEFAULT_API_URL),
  supabaseUrl: readRequiredEnv(["VITE_SUPABASE_CO"]),
  supabaseAnonKey: readRequiredEnv(["VITE_SUPABASE_ANON"]),
  supabasePublishableKey: import.meta.env.VITE_PUBLIC_SUPABASE_PUBLISHABLE_DEFAULT_KEY,
} as const;
