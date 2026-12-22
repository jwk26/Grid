// The Edit row of a Bit's menu opens its task window with focus in the title field (SPEC §Item menus
// and Grid keyboard, "Edit"). The window reads the Bit after it opens, so the wish waits here for it,
// with what had the focus, which gets it back when the window closes.

type Wish = { bitId: string; opener: Element | null };

let wish: Wish | null = null;

/** The next window that opens this Bit focuses its title field. */
export function wantTitleFocus(bitId: string): void {
  wish = { bitId, opener: document.activeElement };
}

/** The wish of the window that opened this Bit, or `null`; a wish ends with any window. */
export function takeTitleFocus(bitId: string | null): Pick<Wish, "opener"> | null {
  const mine = wish?.bitId === bitId ? wish : null;
  wish = null;
  return mine;
}
