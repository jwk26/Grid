import { create } from "zustand";
import type { PageCell } from "@/lib/grid-stop";

type OpenCell = PageCell & { by: "pointer" | "keys" };

/** The empty cell whose menu is open. A store, so that opening one draws one cell and not the whole Grid. */
export const useCellMenuStore = create<{ open: OpenCell | null }>(() => ({ open: null }));

export const setCellMenu = (open: OpenCell | null) => useCellMenuStore.setState({ open });

/** How the menu of this cell was opened, or `null` while it is closed. */
export const useCellMenu = (x: number, y: number) =>
  useCellMenuStore(({ open }) => (open !== null && open.x === x && open.y === y ? open.by : null));
