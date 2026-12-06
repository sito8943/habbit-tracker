import { describe, expect, it } from "vitest";
import { DEFAULT_HEATMAP_COLUMNS } from "./constants";
import { getHeatmapColumns } from "./utils";

describe("getHeatmapColumns", () => {
  it("falls back to the default without a width", () => {
    expect(getHeatmapColumns(0)).toBe(DEFAULT_HEATMAP_COLUMNS);
  });

  it("fits 14px cells with 3px gaps", () => {
    expect(getHeatmapColumns(14)).toBe(1);
    expect(getHeatmapColumns(31)).toBe(2);
    expect(getHeatmapColumns(30)).toBe(1);
    expect(getHeatmapColumns(400)).toBe(23);
  });

  it("never goes below one column", () => {
    expect(getHeatmapColumns(5)).toBe(1);
  });
});
