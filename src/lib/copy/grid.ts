// The Grid 화면 rows of the copy table that an ordinary Grid uses (Phase 60; `ko-copy.tsv`). Names on
// cards and cells follow the screen language: English until the card family phase (D4).

import { defineCopy } from "./resource";

export interface GridCopy {
  emptyCell: string;
}

export const GRID_COPY = defineCopy<GridCopy>({
  emptyCell: { ko: "빈 칸, {r}행 {c}열", en: "Empty cell, row {r}, column {c}" },
});

/** Each moved Grid row and its key. */
export const GRID_COPY_ROWS: Readonly<Record<string, keyof GridCopy>> = {
  "Grid-28": "emptyCell",
};
