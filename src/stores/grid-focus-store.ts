"use client";

import { create } from "zustand";
import { FIRST_CELL, type Cell } from "@/lib/utils/grid-roving";

// The cell each Grid page was last focused on (SPEC §Item menus and Grid keyboard, "Grid keyboard"):
// disposable, in memory for as long as the tab lives. Outside React's tree of the Grid, so a step
// redraws the two cells it concerns and not all 162.

type GridFocusState = { cells: Readonly<Record<string, Cell>> };

export const useGridFocusStore = create<GridFocusState>(() => ({ cells: {} }));

/** The key of a Grid page: Home, or the Node whose Grid it is. */
export const gridPage = (parentId: string | null): string => parentId ?? "home";

export const lastCell = (page: string): Cell => useGridFocusStore.getState().cells[page] ?? FIRST_CELL;

export function rememberCell(page: string, cell: Cell): void {
  const { x, y } = lastCell(page);
  if (x === cell.x && y === cell.y) return;
  useGridFocusStore.setState(({ cells }) => ({ cells: { ...cells, [page]: cell } }));
}

/** Whether this cell is the page's one Tab stop. */
export const useIsStopCell = (page: string, x: number, y: number): boolean =>
  useGridFocusStore(({ cells }) => {
    const cell = cells[page] ?? FIRST_CELL;
    return cell.x === x && cell.y === y;
  });
