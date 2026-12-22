// The Edit row of a Bit's menu opens its task window with focus in the title field (SPEC §Item menus
// and Grid keyboard, "Edit"). The window reads the Bit after it opens, so the wish waits here for it.

let wanted: string | null = null;

/** The next window that opens this Bit focuses its title field. */
export function wantTitleFocus(bitId: string): void {
  wanted = bitId;
}

/** Whether the window that opened this Bit focuses its title; the wish ends with any window. */
export function takeTitleFocus(bitId: string | null): boolean {
  const mine = wanted !== null && wanted === bitId;
  wanted = null;
  return mine;
}
