import type { CSSProperties } from "react";

export const PIECE_COUNT = 56;
const COLORS = ["primary", "secondary", "error", "tertiary"] as const;

/** Deterministic pseudo random in [0, 1) so the burst is stable between renders */
const rand = (seed: number): number => {
  const x = Math.sin(seed * 12.9898) * 43758.5453;
  return x - Math.floor(x);
};

/** Direction, reach (vmin), gravity drop, spin, size and colour of one confetti piece */
export const getPieceStyle = (index: number): CSSProperties => {
  const angle = (index / PIECE_COUNT) * Math.PI * 2 + rand(index) * 0.4;
  const reach = 22 + rand(index + 100) * 38;
  return {
    "--x": `${Math.round(Math.cos(angle) * reach)}vmin`,
    "--y": `${Math.round(Math.sin(angle) * reach)}vmin`,
    "--spin": `${Math.round(rand(index + 200) * 720 - 360)}deg`,
    "--size": `${6 + Math.round(rand(index + 300) * 8)}px`,
    "--piece-color": `var(--color-${COLORS[index % COLORS.length]})`,
  } as CSSProperties;
};
