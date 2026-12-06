import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import CompactHeatmap from "./CompactHeatmap";

const cells = Array.from({ length: 8 }, (_, index) => ({
  date: `2026-03-${String(index + 1).padStart(2, "0")}`,
  level: 0 as const,
  isToday: index === 7,
  isFuture: false,
}));

describe("CompactHeatmap", () => {
  it("renders one cell per day with today marked", () => {
    const { container } = render(<CompactHeatmap cells={cells} columns={2} />);
    expect(screen.getByRole("img")).toBeInTheDocument();
    expect(container.querySelectorAll(".compact-heatmap__grid .heatmap__cell")).toHaveLength(8);
    expect(container.querySelectorAll(".heatmap__cell--today")).toHaveLength(1);
    expect(container.querySelector(".compact-heatmap__legend")).toHaveTextContent("LessMore");
  });
});
