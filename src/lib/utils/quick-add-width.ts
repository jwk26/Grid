import { GRID_COLS } from "@/lib/constants";

/** The most cells a task's field takes (SPEC §Quick add, The field). */
export const QUICK_ADD_MAX_CELLS = 4;

/** What stands beside the text: the field's padding, the gap, the `↵` and room for the caret (board, scene `project-qa-*`). */
const BESIDE_TEXT = 52;

type Measures = {
  textWidth: number;
  cellWidth: number;
  gap: number;
  x: number;
  /** Whether the cell at this column, in the field's row, holds an item. */
  isTaken: (x: number) => boolean;
};

/** How many cells the field of a task takes: as few as its text needs, up to a taken cell, the edge or the most. */
export function quickAddCells({ textWidth, cellWidth, gap, x, isTaken }: Measures): number {
  let cells = 1;
  while (
    cells < QUICK_ADD_MAX_CELLS &&
    x + cells < GRID_COLS &&
    !isTaken(x + cells) &&
    cells * cellWidth + (cells - 1) * gap < textWidth + BESIDE_TEXT
  ) {
    cells += 1;
  }
  return cells;
}
