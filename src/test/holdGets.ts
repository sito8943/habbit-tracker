import { jsonResponse } from "./http";
import type { MockApi } from "./mockApi";

export type Gate = {
  /** Serves the held GETs normally */
  release: () => void;
  /** Answers the held GETs with HTTP 500, with `X-Request-Id: requestId` when given */
  fail: (requestId?: string) => void;
  /** Lets later requests through untouched (so a Retry succeeds) */
  stop: () => void;
};

/**
 * Holds every GET of a collection (e.g. `habits`, `categories`) until `release` or `fail`
 */
export const holdGets = (api: MockApi, collection: string): Gate => {
  const server = api.fetchFn.getMockImplementation()!;
  let held = true;
  let answer: "ok" | "fail" = "ok";
  let failedRequestId: string | undefined;
  let release = () => {};
  const gate = new Promise<void>((resolve) => {
    release = resolve;
  });
  api.fetchFn.mockImplementation(async (input, init) => {
    const isGet = (init?.method ?? "GET") === "GET";
    if (held && isGet && new URL(String(input), "http://x").pathname.endsWith(`/${collection}`)) {
      await gate;
      if (answer === "fail") {
        const failed = jsonResponse(500, { message: "boom" });
        if (failedRequestId) failed.headers.set("X-Request-Id", failedRequestId);
        return failed;
      }
    }
    return server(input, init);
  });
  return {
    release,
    fail: (requestId) => {
      answer = "fail";
      failedRequestId = requestId;
      release();
    },
    stop: () => {
      held = false;
    },
  };
};
