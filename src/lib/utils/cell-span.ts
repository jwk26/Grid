import { GRID_COLS } from "@/lib/constants";

/** The most cells that a task's card, and the field that makes one, take (SPEC Grid cards, Width). */
export const MAX_CELLS = 4;

type Measures = {
  /** What it needs from the left edge of its cell, margins included. */
  needed: number;
  cellWidth: number;
  x: number;
  /** Whether the cell at this column, in its row, holds an item. */
  isTaken: (x: number) => boolean;
};

/** How many cells a task takes: as few as it needs, up to a taken cell, the edge or the most. */
export function cellsFor({ needed, cellWidth, x, isTaken }: Measures): number {
  let cells = 1;
  while (cells < MAX_CELLS && x + cells < GRID_COLS && !isTaken(x + cells) && cells * cellWidth < needed) {
    cells += 1;
  }
  return cells;
}

/** What a task's card needs: in the form for one cell, whose margins are smaller, and in the one for more. */
export type CardNeed = { one: number; wide: number };

/** How many cells a task's card takes. In one cell it has a form of its own, so that is asked first. */
export function taskCardCells({ need, ...place }: Omit<Measures, "needed"> & { need: CardNeed }): number {
  if (need.one <= place.cellWidth) return 1;
  // Two at least: in one cell the form for one would be drawn, which has no room.
  return cellsFor({ ...place, needed: Math.max(need.wide, place.cellWidth + 1) });
}
