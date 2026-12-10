import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { useState } from "react";
import { describe, expect, it, vi } from "vitest";
import IconPicker from "./IconPicker";

const Harness = ({ initial = null }: { initial?: string | null }) => {
  const [value, setValue] = useState<string | null>(initial);
  return <IconPicker value={value} color="#3498db" onSelect={setValue} />;
};

const checked = () => screen.getByRole("radio", { checked: true });

describe("IconPicker", () => {
  it("starts with the default icon checked and picks an icon on click", () => {
    render(<Harness />);

    expect(checked()).toHaveAccessibleName("No icon, use the initial");
    fireEvent.click(screen.getByRole("radio", { name: "book open" }));
    expect(checked()).toHaveAccessibleName("book open");
  });

  it("has a single tab stop: the checked cell", () => {
    render(<Harness initial="dumbbell" />);

    const tabbable = screen.getAllByRole("radio").filter((cell) => cell.tabIndex === 0);
    expect(tabbable).toHaveLength(1);
    expect(tabbable[0]).toBe(screen.getByRole("radio", { name: "dumbbell" }));
  });

  it("moves, picks and focuses with arrows, Home and End (wrapping)", () => {
    render(<Harness />);
    const cells = () => screen.getAllByRole("radio");

    cells()[0].focus();
    fireEvent.keyDown(cells()[0], { key: "ArrowRight" });
    expect(checked()).toHaveAccessibleName("droplet");
    expect(checked()).toHaveFocus();

    fireEvent.keyDown(checked(), { key: "ArrowDown" });
    expect(checked()).toHaveAccessibleName("book open");

    fireEvent.keyDown(checked(), { key: "ArrowLeft" });
    fireEvent.keyDown(checked(), { key: "ArrowUp" });
    expect(checked()).toHaveAccessibleName("No icon, use the initial");

    fireEvent.keyDown(checked(), { key: "ArrowLeft" });
    expect(checked()).toBe(cells().at(-1));

    fireEvent.keyDown(checked(), { key: "Home" });
    expect(checked()).toHaveAccessibleName("No icon, use the initial");
    fireEvent.keyDown(checked(), { key: "End" });
    expect(checked()).toBe(cells().at(-1));
    expect(checked()).toHaveFocus();
  });

  it("ignores other keys", () => {
    const onSelect = vi.fn();
    render(<IconPicker value={null} color="#3498db" onSelect={onSelect} />);

    fireEvent.keyDown(screen.getAllByRole("radio")[0], { key: "a" });
    expect(onSelect).not.toHaveBeenCalled();
  });

  it("filters by name and by Spanish terms, and reports when nothing matches", async () => {
    render(<Harness />);
    const search = screen.getByLabelText("Search icons");

    fireEvent.change(search, { target: { value: "running" } });
    expect(screen.getByRole("radio", { name: "person running" })).toBeInTheDocument();
    expect(screen.queryByRole("radio", { name: "dumbbell" })).not.toBeInTheDocument();
    // The default stays available
    expect(screen.getByRole("radio", { name: "No icon, use the initial" })).toBeInTheDocument();

    fireEvent.change(search, { target: { value: "lectura" } });
    expect(screen.getByRole("radio", { name: "book open" })).toBeInTheDocument();

    fireEvent.change(search, { target: { value: "zzzzzz" } });
    expect(screen.getByRole("status")).toHaveTextContent("Searching all icons…");
    await waitFor(() => expect(screen.getByRole("status")).toHaveTextContent("No icons found."));
    expect(screen.getAllByRole("radio")).toHaveLength(1);
  });

  it("checks nothing for a name outside the catalog and keeps the default as tab stop", () => {
    render(<Harness initial="some-future-icon" />);

    expect(screen.queryByRole("radio", { checked: true })).not.toBeInTheDocument();
    expect(screen.getByRole("radio", { name: "No icon, use the initial" }).tabIndex).toBe(0);
  });

  it("searches the full catalog after the curated icons and picks one of them", async () => {
    render(<Harness />);

    fireEvent.change(screen.getByLabelText("Search icons"), { target: { value: "rocket" } });
    const rocket = await screen.findByRole("radio", { name: "rocket" });
    fireEvent.click(rocket);
    expect(checked()).toHaveAccessibleName("rocket");
  });
});
