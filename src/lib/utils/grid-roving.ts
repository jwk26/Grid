import { GRID_COLS, GRID_ROWS } from "@/lib/constants";

// The arrow keys over the cells of a Grid (SPEC §Item menus and Grid keyboard, "Grid keyboard").

export type Cell = { x: number; y: number };

/** The columns that the item over a cell takes: where it starts and how many it covers. */
export type CellSpan = { x: number; width: number };

export type ArrowKey = "ArrowUp" | "ArrowDown" | "ArrowLeft" | "ArrowRight";

/** Where the focus enters a Grid that remembers no cell. */
export const FIRST_CELL: Cell = { x: 0, y: 0 };

export const isArrowKey = (key: string): key is ArrowKey => /^Arrow(Up|Down|Left|Right)$/.test(key);

const oneCell = (x: number): CellSpan => ({ x, width: 1 });

/**
 * The stop one step away, or the same stop at an edge. An item over several cells is one stop, named by
 * its first cell: `spanAt` tells which it is (today every item holds one cell; the card family phase
 * fills it).
 */
export function stepCell({ x, y }: Cell, key: ArrowKey, spanAt: (x: number, y: number) => CellSpan = oneCell): Cell {
  const from = spanAt(x, y);
  const nextX = key === "ArrowRight" ? from.x + from.width : key === "ArrowLeft" ? from.x - 1 : x;
  const nextY = key === "ArrowDown" ? y + 1 : key === "ArrowUp" ? y - 1 : y;
  if (nextX < 0 || nextX >= GRID_COLS || nextY < 0 || nextY >= GRID_ROWS) return { x: from.x, y };
  return { x: spanAt(nextX, nextY).x, y: nextY };
}
