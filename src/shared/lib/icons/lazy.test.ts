import { afterEach, describe, expect, it, vi } from "vitest";

describe("icon lazy loading", () => {
  afterEach(() => {
    vi.restoreAllMocks();
    vi.resetModules();
    vi.doUnmock("@fortawesome/free-solid-svg-icons");
  });

  it("logs the failure and falls back to an empty map when the icon set does not load", async () => {
    vi.doMock("@fortawesome/free-solid-svg-icons", () => {
      throw new Error("chunk failed");
    });
    const error = vi.spyOn(console, "error").mockImplementation(() => {});
    const { loadFaDefinitions } = await import("./lazy");

    const result = await loadFaDefinitions();

    expect(result.size).toBe(0);
    expect(error).toHaveBeenCalledTimes(1);
  });
});
