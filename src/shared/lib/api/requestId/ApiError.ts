import { HttpError } from "@sito/app-core";

/** An `HttpError` that also knows the server's request id for the failed call, when it sent one */
export class ApiError extends HttpError {
  /** Value of `X-Request-Id`; absent when the server or a proxy did not send it */
  readonly requestId: string | undefined;

  constructor(status: number, message: string, body?: unknown, requestId?: string) {
    super(status, message, body);
    this.name = "ApiError";
    this.requestId = requestId;
  }
}
