import { create } from "zustand";
import type { PageCell } from "@/lib/grid-stop";

/** The quick-add field: its cell, and the task window that was in the address when it opened. */
type OpenField = PageCell & { bit: string | null; opening: number };

/** A store, so that opening the field draws one part and not the whole Grid. */
export const useQuickAddStore = create<{ open: OpenField | null }>(() => ({ open: null }));

let opening = 0;

export function openQuickAdd(cell: PageCell): void {
  const bit = new URLSearchParams(window.location.search).get("bit");
  useQuickAddStore.setState({ open: { ...cell, bit, opening: (opening += 1) } });
}

export const closeQuickAdd = (): void => {
  if (useQuickAddStore.getState().open !== null) useQuickAddStore.setState({ open: null });
};
