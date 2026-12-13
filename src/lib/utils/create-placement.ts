import { GRID_COLS, GRID_ROWS } from "@/lib/constants";
import type { GridPosition } from "@/types";

export type CreateKind = "node" | "bit";

// The Grid is read as two halves of 9 columns: Nodes start from the left half, Bits from
// the right half (SPEC Quick Capture Create, Placement; P4-5).
const HALF_COLS = GRID_COLS / 2;

function firstEmptyInHalf(
  occupied: Set<string>,
  fromX: number,
  toX: number,
): GridPosition | null {
  for (let y = 0; y < GRID_ROWS; y += 1) {
    for (let x = fromX; x < toX; x += 1) {
      if (!occupied.has(`${x},${y}`)) {
        return { x, y };
      }
    }
  }

  return null;
}

// Where a dialog create in `auto` placement lands: the first empty cell of the kind's half
// in reading order (rows from the top, left to right), then of the other half in the same
// order; null when the Grid is full.
export function findCreateCell(
  occupied: Set<string>,
  kind: CreateKind,
): GridPosition | null {
  const left = (): GridPosition | null => firstEmptyInHalf(occupied, 0, HALF_COLS);
  const right = (): GridPosition | null => firstEmptyInHalf(occupied, HALF_COLS, GRID_COLS);

  return kind === "node" ? (left() ?? right()) : (right() ?? left());
}
