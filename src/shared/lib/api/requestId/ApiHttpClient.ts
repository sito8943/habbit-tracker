import { HttpClient } from "@sito/app-core";
import type { HttpClientOptions, RequestOptions } from "@sito/app-core";
import { toApiError, withRequestId } from "./utils";

/** `HttpClient` whose failures are `ApiError`s carrying the server's `X-Request-Id` */
export class ApiHttpClient extends HttpClient {
  constructor(options: HttpClientOptions) {
    const { fetchFn, ...rest } = options;
    super({ ...rest, fetchFn: withRequestId(fetchFn ?? ((...args) => fetch(...args))) });
  }

  override async request<T>(path: string, options?: RequestOptions): Promise<T> {
    try {
      return await super.request<T>(path, options);
    } catch (error) {
      throw toApiError(error);
    }
  }
}
