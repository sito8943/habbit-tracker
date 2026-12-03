export interface ApiManagerOptions {
  /** sito-auth base URL (default: VITE_AUTH_URL) */
  authUrl?: string;
  /** habits API base URL (default: VITE_API_URL) */
  apiUrl?: string;
  /** Injectable for tests (default: global fetch) */
  fetchFn?: typeof fetch;
}
