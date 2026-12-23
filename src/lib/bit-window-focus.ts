// A Bit's task window opened from its card takes the focus (SPEC §Item menus and Grid keyboard): the
// menu's Edit puts it in the title field, `Enter` on the card on the window itself. The window reads the
// Bit after it opens, so the wish waits here for it, with what had the focus, which gets it back when
// the window closes.

import { isFocusFree } from "@/lib/grid-stop";

type Wish = { bitId: string; at: "title" | "window"; opener: Element | null };

let wish: Wish | null = null;

/** The next window that opens this Bit takes the focus. */
export function wantWindowFocus(bitId: string, at: Wish["at"]): void {
  wish = { bitId, at, opener: isFocusFree() ? null : document.activeElement };
}

/** The wish of the window that opened this Bit, or `null`; a wish ends with any window. */
export function takeWindowFocus(bitId: string | null): Pick<Wish, "at" | "opener"> | null {
  const mine = wish?.bitId === bitId ? wish : null;
  wish = null;
  return mine;
}
