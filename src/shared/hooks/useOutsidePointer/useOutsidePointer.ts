import { useEffect, type RefObject } from "react";
import type { OutsidePointerOptions } from "./types";

/**
 * While `open`, a press anywhere outside `ref`'s element calls `onOutside`, and the press goes on
 * to whatever it landed on: one tap closes a drawer and does what it meant, instead of a scrim
 * eating the first one. Captured on the document by default, so it runs even when the target
 * stops it; `capture: false` lets a target that stops the press keep it open.
 */
export function useOutsidePointer(
  ref: RefObject<HTMLElement | null>,
  open: boolean,
  onOutside: () => void,
  { capture = true }: OutsidePointerOptions = {}
) {
  useEffect(() => {
    if (!open) return;
    const onPointerDown = (e: PointerEvent) => {
      const element = ref.current;
      if (!element || !(e.target instanceof Node)) return;
      if (!element.contains(e.target)) onOutside();
    };
    document.addEventListener("pointerdown", onPointerDown, capture);
    return () => document.removeEventListener("pointerdown", onPointerDown, capture);
  }, [ref, open, onOutside, capture]);
}
