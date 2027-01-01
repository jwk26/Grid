import type { Node } from "@/types";

// The account's Favorites (SPEC §Favorites, SCHEMA §Favorites): which ones show, in what order, and
// where an added or moved one goes. Pure; a place always counts among the *other* Favorites, from 0.

/** Places on the rail, and how many a window under `LOW_WINDOW_PX` has. */
const PLACES = 5;
const LOW_PLACES = 4;
const LOW_WINDOW_PX = 700;
const MAX_SLOTS = 2;

/** What a caller asks for: a place, the last of `lastOf` places shown, or out. */
export type FavoritePlace = number | Readonly<{ lastOf: number }> | null;

/**
 * What was meant, which stays true when an earlier write fails: after which Favorite (`after`: all that
 * stood above, nearest first; none is the first place), the last place shown, or out.
 */
export type FavoriteAim = Readonly<{ after: readonly string[] }> | Readonly<{ lastOf: number }> | null;

const isLive = (node: Node) => node.deletedAt === null && node.archivedAt === null;

/**
 * The Node and those above it, nearest first, and whether they reach the top: not when one is not there.
 * It stops at a repeat: two moves on their way can show two projects each inside the other.
 */
function wayUp(id: string, nodes: ReadonlyMap<string, Node>): { path: Node[]; reachesTop: boolean } {
  const path = new Map<string, Node>();
  let next: string | null = id;
  while (next !== null) {
    const node = nodes.get(next);
    if (!node || path.has(next)) return { path: [...path.values()], reachesTop: false };
    path.set(next, node);
    next = node.parentId;
  }
  return { path: [...path.values()], reachesTop: true };
}

/** The Favorites that show, in order: the Node and every one above it is there, not in Trash, not in the Archive. */
export function favoritesOf(nodes: Iterable<Node>): Node[] {
  const byId = new Map([...nodes].map((node) => [node.id, node]));
  const shows = (id: string): boolean => {
    const { path, reachesTop } = wayUp(id, byId);
    return reachesTop && path.every(isLive);
  };
  return [...byId.values()]
    .filter((node) => node.favoriteOrder !== null && shows(node.id))
    // Two can share a place until the next read, after a change in another tab.
    .sort((a, b) => a.favoriteOrder! - b.favoriteOrder! || (a.id < b.id ? -1 : 1));
}

/** The Nodes above this one, as far as they are there. */
export const idsAbove = (id: string, nodes: Iterable<Node>): string[] =>
  wayUp(id, new Map([...nodes].map((node) => [node.id, node]))).path.map((node) => node.id).filter((above) => above !== id);

/** Whether the Node is a Favorite or holds one at any depth. `alsoIds`: Nodes that count as Favorites too. */
export function takesFavorite(nodeId: string, nodes: ReadonlyMap<string, Node>, alsoIds: Iterable<string> = []): boolean {
  const isIn = (id: string): boolean => id === nodeId || wayUp(id, nodes).path.some((node) => node.id === nodeId || node.parentId === nodeId);
  for (const node of nodes.values()) if (node.favoriteOrder !== null && isIn(node.id)) return true;
  return [...alsoIds].some(isIn);
}

/** What was meant by a place among the others as they stand now. */
export function aimOf(place: FavoritePlace, others: readonly string[]): FavoriteAim {
  return typeof place === "number" ? { after: others.slice(0, place).reverse() } : place;
}

/** The place of an aim among the others: after the nearest one that is still there, else first. */
export function placeOf(aim: FavoriteAim, others: readonly string[]): number | null {
  if (aim === null) return null;
  if ("lastOf" in aim) return Math.min(others.length, aim.lastOf - 1);
  const nearest = aim.after.find((id) => others.includes(id));
  return nearest === undefined ? 0 : others.indexOf(nearest) + 1;
}

/** The order with one added, moved (`place`, capped at the end) or taken out (`null`). */
export function withFavorite(order: readonly string[], id: string, place: number | null): string[] {
  const others = order.filter((one) => one !== id);
  return place === null ? others : [...others.slice(0, place), id, ...others.slice(place)];
}

/** Where a row stands on the screen. */
export type RowBox = Readonly<{ top: number; bottom: number }>;

/** The rows as they stand without the gap that opens for what is held, so that a place does not change as they make way. */
const rowsAbove = (y: number, rows: readonly RowBox[]): number => rows.filter(({ bottom }) => bottom < y).length;

/**
 * The place at this height on the rail, the one that the gap then opens under the pointer, as an app makes way on a phone (user, 2027-01-01). Its `rows` are the other Favorites there: never past the
 * last place shown.
 */
export const placeOnRail = (y: number, rows: readonly RowBox[], places: number): number => Math.min(rowsAbove(y, rows), places - 1);

/**
 * The place of a Favorite that is let go at this height in the open drawer, whose `rows` are the others there. It counts
 * after those on the rail, and above the first row it is the drawer's front: one that came from the rail frees a place
 * there, which that first row takes.
 */
export const placeInDrawer = (y: number, rows: readonly RowBox[], onRail: number, places: number): number => Math.max(onRail + rowsAbove(y, rows), places);

/** How many Favorites show, how many are in the drawer, and how many dotted slots show the room left. */
export function shownFavorites(count: number, places: number): { shown: number; more: number; slots: number } {
  const shown = Math.min(count, places);
  return { shown, more: count - shown, slots: Math.min(places - shown, MAX_SLOTS) };
}

/** The places for Favorites in a window of this height. */
export const favoritePlaces = (windowHeight: number): number => (windowHeight < LOW_WINDOW_PX ? LOW_PLACES : PLACES);

export const favoriteHref = (id: string): string => `/grid/${id}`;

/** A Favorite's place in the rail's Tab stop. */
export const favoriteStop = (id: string): string => `favorite:${id}`;
