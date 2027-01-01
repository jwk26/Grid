import { isWindowFocusWanted } from "@/lib/bit-window-focus";
import { isFocusFree, isGridEntryWanted } from "@/lib/grid-stop";
import { giveFocusBack } from "@/lib/launcher-open";

// The rail's stops in the page (`use-rail-focus.ts`), for what an entry opened and that outlives it. A stop is known
// by its id: each layout draws a rail of its own, and a Favorite can go or move into the drawer.

const RAIL = '[data-part="sidebar"]';
const DRAWER_ROWS = '[data-slot="sidebar-drawer-rows"]';

/** The list of stops that an entry is one of: the drawer's rows, or the rail. */
export const stopListOf = (entry: Element): Element | null => entry.closest(`${DRAWER_ROWS}, ${RAIL}`);

/** The stop that `Tab` enters the list at, which is what stands in the place of one that went. */
const presentStop = (list: Element | null): HTMLElement | null =>
  list?.querySelector<HTMLElement>('[data-rail-stop][tabindex="0"]') ?? null;

export function focusPresentStop(list: Element | null): void {
  if (list?.isConnected) presentStop(list)?.focus();
}

/** Longer than the rail takes to draw itself without a stop that went. */
const REDRAWN_MS = 50;

/** The stop on the rail, else what stands in its place once the rail knows; over a task window that window. */
export function focusRailStop(id: string): void {
  const own = [...document.querySelectorAll<HTMLElement>(`${RAIL} [data-rail-stop]:not(:disabled)`)].find(({ dataset }) => dataset.railStop === id);
  if (own !== undefined) return giveFocusBack(own);
  const present = presentStop(document.querySelector(RAIL));
  if (present !== null) return giveFocusBack(present);
  // No stop has the place yet.
  setTimeout(() => {
    if (isFocusFree() && !isGridEntryWanted() && !isWindowFocusWanted()) giveFocusBack(presentStop(document.querySelector(RAIL)));
  }, REDRAWN_MS);
}
