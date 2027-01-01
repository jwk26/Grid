import { railEdge } from "@/lib/rail-edge";
import { favoritePlaces, favoriteStop, placeInDrawer, placeOnRail, type RowBox } from "@/lib/utils/favorites";

// Where on the screen something dragged would go among the Favorites (SPEC §Favorites, Dragging). Read from the page at
// each move: the rail and the drawer scroll, and their rows come and go.

const PART = '[data-slot="sidebar-favorites"]';
/** Not one that only shows that a card would push the last Favorite in. */
const DRAWER_BUTTON = `${PART} [data-rail-stop="drawer"]:not([data-coming])`;
const DRAWER = '[data-slot="popover-content"][data-state="open"]';
export const DRAWER_ROWS = '[data-slot="sidebar-drawer-rows"]';

/** How far the lit part reaches over its first and under its last row; `--favorites-lit-edge` draws it. */
const LIT_EDGE = 5;
/** Under the last row they take in one more: with every place taken no slot is there to aim at. */
const REACH_BELOW = 44;
/** As far down as that from `bottom`, and never onto 휴지통 and what stands beside it, which a low window brings near. */
const reachOf = (bottom: number): number => Math.min(bottom + REACH_BELOW, (document.querySelector('[data-sidebar-zone="c"]')?.getBoundingClientRect().top ?? Infinity) - 1);

type Point = Readonly<{ x: number; y: number }>;

/**
 * The other Favorites in a list, by where each is laid out and not by a motion on its way, and as if no gap were open.
 * The one that is dragged itself takes no room.
 */
function boxesOf(list: HTMLElement | null, rows: string, but: string | null): RowBox[] {
  if (list === null) return [];
  const { top } = list.getBoundingClientRect();
  const boxes: RowBox[] = [];
  let gap = 0;
  for (const child of list.children) {
    if (!(child instanceof HTMLElement)) continue;
    if (child.matches('[data-slot="sidebar-gap"]')) gap = child.offsetHeight + parseFloat(getComputedStyle(list).rowGap || "0");
    const row = child.matches(rows) ? child : child.querySelector<HTMLElement>(rows);
    if (row === null || row.dataset.railStop === but) continue;
    const from = top + child.offsetTop - gap;
    boxes.push({ top: from, bottom: from + child.offsetHeight });
  }
  return boxes;
}
const onRail = (but: string | null) => boxesOf(document.querySelector<HTMLElement>(PART), '[data-rail-stop][data-sidebar-key="favorite"]', but === null ? null : favoriteStop(but));
const inDrawer = (but: string | null) => boxesOf(document.querySelector<HTMLElement>(DRAWER_ROWS), "[data-rail-stop]", but);

/** The open drawer's box. */
export function drawerBox(): DOMRect | null {
  return document.querySelector(DRAWER_ROWS)?.closest(DRAWER)?.getBoundingClientRect() ?? null;
}

/** The place on the rail at this height; `null` above and below the Favorites. `but`: the one that is dragged itself. */
export function railPlaceAt(y: number, but: string | null = null): number | null {
  const box = document.querySelector(PART)?.getBoundingClientRect();
  if (!box || y < box.top - LIT_EDGE || y > reachOf(box.bottom)) return null;
  return placeOnRail(y, onRail(but), favoritePlaces(window.innerHeight));
}

/** Over the open drawer, or in the gap before it. */
function isInDrawer({ x, y }: Point): boolean {
  const drawer = drawerBox();
  return drawer !== null && x > (railEdge() ?? 0) && x <= drawer.right && y >= drawer.top && y <= drawer.bottom;
}

/** Over the rail or the open drawer, where a card goes on as its icon. */
export const isBesideGrid = (point: Point): boolean => point.x <= (railEdge() ?? 0) || isInDrawer(point);

/**
 * Where a Favorite goes that is let go here, or a project's card, which has no `id` yet: a place among the others, `out` of the Favorites, or `null` for back. The
 * open drawer and the gap before it take it in, so that a near miss takes nothing out: there is no Undo.
 */
export function favoritePlaceAt(point: Point, id: string | null): number | "out" | null {
  const { x, y } = point;
  const places = favoritePlaces(window.innerHeight);
  if (x <= (railEdge() ?? 0)) {
    if (x < 0) return null;
    const button = document.querySelector(DRAWER_BUTTON)?.getBoundingClientRect();
    return button && y >= button.top && y <= reachOf(button.bottom) ? places : railPlaceAt(y, id);
  }
  if (!isInDrawer(point)) return "out";
  return placeInDrawer(y, inDrawer(id), onRail(id).length, places);
}
