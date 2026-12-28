// A Bit's task window opened from its card takes the focus (SPEC §Item menus and Grid keyboard): `Enter`
// on the card puts it on the window itself, a step found in the launcher on that step. The window reads the Bit after it opens, so the wish waits here for it, with what
// had the focus, which gets it back when the window closes. A window that shows the Bit already takes it
// at once.

import { isFocusFree } from "@/lib/grid-stop";

export type WindowPlace = "window" | { stepId: string };
type Wish = { bitId: string; at: WindowPlace; opener: Element | null };

let wish: Wish | null = null;
let shown: { bitId: string; focus: (at: WindowPlace) => void } | null = null;

/** The window that shows this Bit now, and how it takes the focus. */
export function registerBitWindow(bitId: string, focus: (at: WindowPlace) => void): () => void {
  const mine = { bitId, focus };
  shown = mine;
  return () => {
    if (shown === mine) shown = null;
  };
}

/** The window that shows this Bit, or the next one that opens it, takes the focus. */
export function wantWindowFocus(bitId: string, at: WindowPlace): void {
  if (shown?.bitId === bitId) return shown.focus(at);
  wish = { bitId, at, opener: isFocusFree() ? null : document.activeElement };
}

/** Whether a window is on its way that will take the focus. */
export const isWindowFocusWanted = (): boolean => wish !== null;

/** The wish of the window that opened this Bit, or `null`; a wish ends with any window. */
export function takeWindowFocus(bitId: string | null): Pick<Wish, "at" | "opener"> | null {
  const mine = wish?.bitId === bitId ? wish : null;
  wish = null;
  return mine;
}

/** Ends the wish of a window that never shows, for whichever Bit: what had the focus gets it back. */
export function dropWindowFocus(): Pick<Wish, "opener"> | null {
  const mine = wish;
  wish = null;
  return mine;
}
