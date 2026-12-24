import { create } from "zustand";
import type { PageCell } from "@/lib/grid-stop";

/** The quick-add field: its cell, and the task window that was in the address when it opened. */
export type OpenField = PageCell & {
  bit: string | null;
  opening: number;
  text: string;
  /** The text it came back with after its create was rolled back. */
  returned: string | null;
  /** `Esc` asked whether the text goes. */
  isAsking: boolean;
};

/** A store, so that opening the field draws one part and not the whole Grid. */
export const useQuickAddStore = create<{ open: OpenField | null }>(() => ({ open: null }));

let opening = 0;

export function openQuickAdd({ page, x, y }: PageCell, returned: string | null = null): void {
  const bit = new URLSearchParams(window.location.search).get("bit");
  useQuickAddStore.setState({ open: { page, x, y, bit, opening: (opening += 1), text: returned ?? "", returned, isAsking: false } });
}

export function changeQuickAdd(change: Partial<Pick<OpenField, "text" | "isAsking">>): void {
  const { open } = useQuickAddStore.getState();
  if (open !== null) useQuickAddStore.setState({ open: { ...open, ...change } });
}

export const closeQuickAdd = (): void => {
  if (useQuickAddStore.getState().open !== null) useQuickAddStore.setState({ open: null });
};
