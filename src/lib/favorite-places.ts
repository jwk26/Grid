import { favoritePlaces, placeOnRail, type RowBox } from "@/lib/utils/favorites";

// Where on the screen something dragged would go among the Favorites (SPEC §Favorites, Dragging). Read from the page at
// each move: the rail scrolls, and its rows come and go.

const PART = '[data-slot="sidebar-favorites"]';
const ON_RAIL = '[data-rail-stop][data-sidebar-key="favorite"]';

/** How far the lit part reaches over its first and under its last row; `--favorites-lit-edge` draws it. */
const LIT_EDGE = 5;

export const boxesOf = (list: Element | null, rows: string): RowBox[] =>
  [...(list?.querySelectorAll(rows) ?? [])].map((row) => row.getBoundingClientRect());

/** The place on the rail at this height; `null` above and below the Favorites. `but`: the one that is dragged itself. */
export function railPlaceAt(y: number, but = ""): number | null {
  const part = document.querySelector(PART);
  const box = part?.getBoundingClientRect();
  if (!box || y < box.top - LIT_EDGE || y > box.bottom + LIT_EDGE) return null;
  return placeOnRail(y, boxesOf(part, `${ON_RAIL}${but}`), favoritePlaces(window.innerHeight));
}
