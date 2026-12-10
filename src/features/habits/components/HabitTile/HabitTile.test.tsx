import { render, screen, waitFor } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import HabitTile from "./HabitTile";

const iconName = (container: HTMLElement) =>
  container.querySelector("svg")?.getAttribute("data-icon");

describe("HabitTile", () => {
  it("renders a curated icon at once", () => {
    const { container } = render(<HabitTile name="Gym" icon="dumbbell" />);
    expect(iconName(container)).toBe("dumbbell");
  });

  it.each([
    [" gym", "G"],
    ["éclair", "É"],
    ["   ", "?"],
  ])("shows the first letter of %j when there is no icon", (name, letter) => {
    const { container } = render(<HabitTile name={name} />);
    expect(container.querySelector("svg")).toBeNull();
    expect(container).toHaveTextContent(letter);
  });

  it("shows the letter first and swaps in an icon outside the curated set once it loads", async () => {
    const { container } = render(<HabitTile name="Space" icon="rocket" />);
    expect(container).toHaveTextContent("S");
    await waitFor(() => expect(iconName(container)).toBe("rocket"));
    expect(screen.queryByText("S")).not.toBeInTheDocument();
  });

  it("keeps the letter for a name that does not exist", async () => {
    const { container } = render(<HabitTile name="Future" icon="some-future-icon" />);
    await new Promise((resolve) => setTimeout(resolve, 50));
    expect(container.querySelector("svg")).toBeNull();
    expect(container).toHaveTextContent("F");
  });
});
