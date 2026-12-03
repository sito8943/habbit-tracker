// @vitest-environment jsdom
import { cleanup, renderHook } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { useOutsidePointer } from "./useOutsidePointer";

afterEach(() => {
  cleanup();
  document.body.replaceChildren();
});

const setup = (open: boolean) => {
  const drawer = document.createElement("aside");
  const inside = document.createElement("button");
  const outside = document.createElement("button");
  drawer.append(inside);
  document.body.append(drawer, outside);
  const onOutside = vi.fn();
  const onClick = vi.fn();
  outside.addEventListener("click", onClick);
  renderHook(() => useOutsidePointer({ current: drawer }, open, onOutside));
  return { inside, outside, onOutside, onClick };
};

const press = (target: Element) =>
  target.dispatchEvent(new Event("pointerdown", { bubbles: true }));

describe("useOutsidePointer", () => {
  it("closes on a press outside and lets the click through", () => {
    const { outside, onOutside, onClick } = setup(true);
    press(outside);
    outside.click();
    expect(onOutside).toHaveBeenCalledOnce();
    expect(onClick).toHaveBeenCalledOnce();
  });

  it("ignores presses inside and does nothing while closed", () => {
    const open = setup(true);
    press(open.inside);
    expect(open.onOutside).not.toHaveBeenCalled();
    cleanup();
    const closed = setup(false);
    press(closed.outside);
    expect(closed.onOutside).not.toHaveBeenCalled();
  });
});
