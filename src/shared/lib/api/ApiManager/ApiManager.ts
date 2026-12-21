import { env } from "@/config/env";
import { SESSION_STORAGE_KEY } from "@/features/auth/constants";
import { UserApiClient } from "@sito/app-core";
import { HttpClient, SessionManager } from "@sito/app-core";
import { ApiHttpClient } from "@/shared/lib/api/requestId";
import type { ApiManagerOptions } from "./types";

/**
 * Composition root of the API layer: one SessionManager shared by the
 * sito-auth client and the habits API client, so both use the same tokens
 * and the same single-flight refresh.
 */
export class ApiManager {
  readonly session: SessionManager;
  readonly user: UserApiClient;
  /** Client bound to the habits API (VITE_API_URL); feature clients use it from PR 2 */
  readonly http: ApiHttpClient;

  constructor(options: ApiManagerOptions = {}) {
    const { authUrl = env.authUrl, apiUrl = env.apiUrl, fetchFn } = options;

    this.session = new SessionManager({ storageKey: SESSION_STORAGE_KEY });
    const authHttp = new HttpClient({ baseUrl: authUrl, session: this.session, fetchFn });
    this.http = new ApiHttpClient({ baseUrl: apiUrl, session: this.session, fetchFn });
    this.user = new UserApiClient(authHttp, this.session);
    this.session.setRefresher((refreshToken) => this.user.refresh(refreshToken));
  }
}
