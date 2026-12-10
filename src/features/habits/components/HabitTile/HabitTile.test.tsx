import { render } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import HabitTile from "./HabitTile";

const iconName = (container: HTMLElement) =>
  container.querySelector("svg")?.getAttribute("data-icon");

describe("HabitTile", () => {
  it("renders the habit's icon", () => {
    const { container } = render(<HabitTile icon="dumbbell" />);
    expect(iconName(container)).toBe("dumbbell");
  });

  it.each([undefined, "some-future-icon"])("falls back to the check list for %s", (icon) => {
    const { container } = render(<HabitTile icon={icon} />);
    expect(iconName(container)).toBe("list-check");
  });
});
