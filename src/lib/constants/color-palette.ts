import { hexToHsl } from "@/lib/utils/color";

/** The eight project colours, in the board's order (DESIGN_TOKENS `--node-color-1` to `-8`). */
export const COLOR_PALETTE = [
  "#e08a6c",
  "#6fae7c",
  "#b79ad0",
  "#e3c256",
  "#6aa9c7",
  "#e39ab4",
  "#e2a25c",
  "#9ab868",
] as const;

/** The same eight as a project stores them. */
export const PROJECT_COLORS: readonly string[] = COLOR_PALETTE.map(hexToHsl);

export function getRandomColor(): string {
  return COLOR_PALETTE[Math.floor(Math.random() * COLOR_PALETTE.length)];
}
