import { describe, expect, it, vi } from "vitest";
import { isHttpError } from "@sito/app-core";
import { ApiError } from "./ApiError";
import { ApiHttpClient } from "./ApiHttpClient";
import { getRequestId } from "./utils";

const respond = (status: number, body: string, headers: Record<string, string> = {}) =>
  vi.fn<typeof fetch>(async () => new Response(body, { status, headers }));

const failure = async (fetchFn: typeof fetch): Promise<unknown> => {
  const client = new ApiHttpClient({ baseUrl: "http://api.test", fetchFn });
  return client.get("/habits", { auth: false }).then(
    () => undefined,
    (error: unknown) => error
  );
};

describe("ApiHttpClient", () => {
  it("attaches X-Request-Id to the error and keeps status, message and body", async () => {
    const error = await failure(
      respond(500, JSON.stringify({ message: "boom", code: "X" }), { "X-Request-Id": "abc-123" })
    );

    expect(error).toBeInstanceOf(ApiError);
    expect(isHttpError(error, 500)).toBe(true);
    expect(getRequestId(error)).toBe("abc-123");
    expect((error as ApiError).message).toBe("boom");
    expect((error as ApiError).body).toEqual({ message: "boom", code: "X" });
  });

  it("works for an empty error body", async () => {
    const error = await failure(respond(503, "", { "X-Request-Id": "abc-123" }));

    expect(getRequestId(error)).toBe("abc-123");
    expect((error as ApiError).status).toBe(503);
    expect((error as ApiError).body).toBeUndefined();
  });

  it("degrades to a plain error without the header", async () => {
    const error = await failure(respond(500, JSON.stringify({ message: "boom" })));

    expect(isHttpError(error, 500)).toBe(true);
    expect(getRequestId(error)).toBeUndefined();
    expect((error as ApiError).message).toBe("boom");
  });

  it("leaves non-JSON error bodies alone", async () => {
    const error = await failure(respond(502, "<html>bad gateway</html>", { "X-Request-Id": "x" }));

    expect(isHttpError(error, 502)).toBe(true);
    expect(getRequestId(error)).toBeUndefined();
  });

  it("returns successful responses untouched", async () => {
    const client = new ApiHttpClient({
      baseUrl: "http://api.test",
      fetchFn: respond(200, JSON.stringify({ ok: true }), { "X-Request-Id": "abc" }),
    });

    await expect(client.get("/habits", { auth: false })).resolves.toEqual({ ok: true });
  });
});
