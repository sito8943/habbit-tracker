import { HttpError } from "@sito/app-core";
import { isRecord } from "@/shared/lib/api/validation";
import { ApiError } from "./ApiError";
import { REQUEST_ID_BODY_KEY, REQUEST_ID_HEADER } from "./constants";

/**
 * @param fetchFn - the fetch to wrap
 * @returns a fetch that copies `X-Request-Id` of failed responses into their JSON body (an empty
 *   body becomes `{}`), so it survives `HttpClient`; other bodies and successes pass untouched
 */
export const withRequestId =
  (fetchFn: typeof fetch): typeof fetch =>
  async (input, init) => {
    const response = await fetchFn(input, init);
    const requestId = response.headers.get(REQUEST_ID_HEADER);
    if (response.ok || !requestId) return response;

    const text = await response.clone().text();
    let body: unknown;
    try {
      body = text.trim() === "" ? {} : JSON.parse(text);
    } catch {
      return response;
    }
    if (!isRecord(body)) return response;

    return new Response(JSON.stringify({ ...body, [REQUEST_ID_BODY_KEY]: requestId }), {
      status: response.status,
      statusText: response.statusText,
      headers: response.headers,
    });
  };

/**
 * @param error - caught from `HttpClient`
 * @returns an `ApiError` with the request id and the original body for an `HttpError`; any other
 *   value unchanged
 */
export const toApiError = (error: unknown): unknown => {
  if (!(error instanceof HttpError) || error instanceof ApiError) return error;
  const body = error.body;
  if (!isRecord(body) || typeof body[REQUEST_ID_BODY_KEY] !== "string") return error;

  const { [REQUEST_ID_BODY_KEY]: requestId, ...rest } = body;
  const apiError = new ApiError(
    error.status,
    error.message,
    Object.keys(rest).length > 0 ? rest : undefined,
    requestId as string
  );
  apiError.stack = error.stack;
  return apiError;
};

/** @returns the request id of a failed API call, or undefined when there is none */
export const getRequestId = (error: unknown): string | undefined =>
  error instanceof ApiError ? error.requestId : undefined;
