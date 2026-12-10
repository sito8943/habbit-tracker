import { act, renderHook, waitFor } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { useFaIconSearch } from "./useFaIconSearch";
import { useFaIcon } from "./useFaIcon";
import * as lazy from "./lazy";
import { FA_ICONS } from "./constants";

describe("useFaIconSearch", () => {
  it("lists the curated icons for a blank query without loading anything", () => {
    const load = vi.spyOn(lazy, "loadFullCatalog");
    const { result } = renderHook(() => useFaIconSearch("  "));
    expect(result.current.isLoading).toBe(false);
    expect(result.current.results).toHaveLength(FA_ICONS.length);
    expect(load).not.toHaveBeenCalled();
    load.mockRestore();
  });

  it("shows curated matches at once, then adds the rest of the full catalog after them", async () => {
    const { result } = renderHook(() => useFaIconSearch("rocket"));
    expect(result.current.isLoading).toBe(true);
    await waitFor(() => expect(result.current.isLoading).toBe(false));
    expect(result.current.results.map((entry) => entry.name)).toContain("rocket");

    const { result: wide } = renderHook(() => useFaIconSearch("book"));
    await waitFor(() => expect(wide.current.isLoading).toBe(false));
    const names = wide.current.results.map((entry) => entry.name);
    const curated = FA_ICONS.map((entry) => entry.name);
    // Curated matches first, then names only the full catalog has
    const firstExtra = names.findIndex((name) => !curated.includes(name));
    expect(firstExtra).toBeGreaterThan(0);
    expect(names.slice(0, firstExtra).every((name) => curated.includes(name))).toBe(true);
    expect(new Set(names).size).toBe(names.length);
  });

  it("keeps the curated matches when the full catalog fails to load", async () => {
    vi.spyOn(lazy, "loadFullCatalog").mockResolvedValue([]);
    vi.spyOn(lazy, "loadFaDefinitions").mockResolvedValue(new Map());
    const { result } = renderHook(() => useFaIconSearch("water"));
    await waitFor(() => expect(result.current.isLoading).toBe(false));
    expect(result.current.results.map((entry) => entry.name)).toContain("glass-water");
    vi.restoreAllMocks();
  });
});

describe("useFaIcon", () => {
  it("is undefined for no name", () => {
    const { result } = renderHook(() => useFaIcon(undefined));
    expect(result.current).toBeUndefined();
  });

  it("resolves a name outside the curated set from the full set, and caches it", async () => {
    const { result, rerender } = renderHook(({ name }) => useFaIcon(name), {
      initialProps: { name: "rocket" },
    });
    await waitFor(() => expect(result.current?.iconName).toBe("rocket"));
    await act(async () => rerender({ name: "rocket" }));
    expect(lazy.getLoadedFaIcon("rocket")?.iconName).toBe("rocket");
    expect(lazy.getLoadedFaIcon("some-future-icon")).toBeUndefined();
  });
});
