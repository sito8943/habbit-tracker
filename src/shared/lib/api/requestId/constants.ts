/** Response header the habits server sets on every response (exposed through CORS) */
export const REQUEST_ID_HEADER = "X-Request-Id";

/**
 * `HttpClient` throws away the response headers, so the fetch wrapper carries the id inside the
 * error body under this key; `ApiHttpClient` moves it onto `ApiError.requestId`
 */
export const REQUEST_ID_BODY_KEY = "__requestId";
