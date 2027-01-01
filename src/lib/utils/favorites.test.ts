import { describe, expect, it } from "vitest";
import { baseEntities } from "@/lib/db/boundary-cases";
import type { Node } from "@/types";
import { aimOf, favoritePlaces, favoritesOf, idsAbove, placeInDrawer, placeOf, placeOnRail, shownFavorites, takesFavorite, withFavorite } from "./favorites";

const node = (id: string, favoriteOrder: number | null, extra: Partial<Node> = {}): Node => ({
  ...baseEntities.node, parentId: null, deletedAt: null, archivedAt: null, id, favoriteOrder, ...extra,
});
const ids = (nodes: Node[]) => favoritesOf(nodes).map((one) => one.id);

describe("favoritesOf", () => {
  it("gives the order of the places, gaps and equal places included", () => {
    expect(ids([node("c", 7), node("a", 0), node("no", null), node("e", 3), node("d", 3)])).toEqual(["a", "d", "e", "c"]);
  });

  it("leaves out one in Trash or in the Archive, below one that is, and one whose parent is not there", () => {
    const rows = [
      node("trashed", 0, { deletedAt: 1 }), node("archived", 1, { archivedAt: 1 }),
      node("in", 2, { parentId: "trashed" }), node("deep", 3, { parentId: "in" }),
      node("orphan", 4, { parentId: "gone" }), node("top", null), node("inTop", 5, { parentId: "top" }),
    ];
    expect(ids(rows)).toEqual(["inTop"]);
  });
});

describe("takesFavorite", () => {
  const rows = new Map([node("p", null), node("q", null, { parentId: "p" }), node("f", 0, { parentId: "q" }), node("o", null)].map((n) => [n.id, n]));
  it("is true for the Favorite and for each project above it", () => {
    expect(["f", "q", "p", "o"].map((id) => takesFavorite(id, rows))).toEqual([true, true, true, false]);
    expect(takesFavorite("o", rows, ["o"])).toBe(true);
  });
});

// Two moves on their way can show two projects each inside the other until one is answered.
it("ends on projects that are each other's parent: they do not show, and hold only their own", () => {
  const rows = [node("a", 0, { parentId: "b" }), node("b", null, { parentId: "a" }), node("o", 1), node("p", null)];
  expect(ids(rows)).toEqual(["o"]);
  const byId = new Map(rows.map((one) => [one.id, one]));
  expect(["a", "b", "o", "p"].map((id) => takesFavorite(id, byId))).toEqual([true, true, true, false]);
});

describe("places", () => {
  const order = ["a", "b", "c"];
  it("adds, moves and removes, at both ends and past them", () => {
    expect([0, 2, 3, 9].map((place) => withFavorite(order, "x", place).join(""))).toEqual(["xabc", "abxc", "abcx", "abcx"]);
    expect([0, 1, 2, 9].map((place) => withFavorite(order, "a", place).join(""))).toEqual(["abc", "bac", "bca", "bca"]);
    expect(withFavorite(order, "b", null)).toEqual(["a", "c"]);
    expect(withFavorite(order, "x", null)).toEqual(order);
  });

  it("an aim stands after the nearest Favorite that is left, else first", () => {
    const aim = aimOf(2, order);
    expect(placeOf(aim, order)).toBe(2);
    expect(placeOf(aim, ["n", "a", "c"])).toBe(2);
    expect(placeOf(aim, ["c"])).toBe(0);
    expect(placeOf(aimOf(9, order), order)).toBe(3);
    expect(placeOf(aimOf(0, order), order)).toBe(0);
    expect(placeOf(null, order)).toBeNull();
  });

  it("the last place shown is the end until all are taken", () => {
    const of = (count: number, lastOf: number) => placeOf(aimOf({ lastOf }, []), Array.from({ length: count }, (_, i) => `${i}`));
    expect([0, 3, 4, 5, 12].map((count) => of(count, 5))).toEqual([0, 3, 4, 4, 4]);
    expect([3, 4].map((count) => of(count, 4))).toEqual([3, 3]);
  });
});

it("0 to 12 Favorites: what shows, the drawer, the slots", () => {
  const row = (places: number) => Array.from({ length: 13 }, (_, count) => Object.values(shownFavorites(count, places)).join());
  expect(row(5)).toEqual(["0,0,2", "1,0,2", "2,0,2", "3,0,2", "4,0,1", "5,0,0", "5,1,0", "5,2,0", "5,3,0", "5,4,0", "5,5,0", "5,6,0", "5,7,0"]);
  expect(row(4)).toEqual(["0,0,2", "1,0,2", "2,0,2", "3,0,1", "4,0,0", "4,1,0", "4,2,0", "4,3,0", "4,4,0", "4,5,0", "4,6,0", "4,7,0", "4,8,0"]);
  expect([699, 700].map(favoritePlaces)).toEqual([4, 5]);
});

describe("idsAbove", () => {
  const nodes = [node("top", 0), node("mid", null, { parentId: "top" }), node("low", null, { parentId: "mid" }), node("x", null, { parentId: "y" }), node("y", null, { parentId: "x" })];
  it.each([["low", ["mid", "top"]], ["top", []], ["not there", []], ["x", ["y"]]])("%s", (id, above) => {
    expect(idsAbove(id, nodes)).toEqual(above);
  });
});

// The three button sizes of the rail, 6px and 3px apart (SPEC §Sidebar, Size).
describe.each([[44, 6], [38, 6], [36, 3]])("the place at a height on the rail, rows of %ipx", (size, gap) => {
  const rows = (count: number) => Array.from({ length: count }, (_, i) => ({ top: 100 + i * (size + gap), bottom: 100 + i * (size + gap) + size }));
  it.each([0, 1, 2, 3, 4, 5])("is right at every height over %i rows", (count) => {
    for (let y = 80; y < 100 + 6 * (size + gap); y += 1) {
      // The row that lies there makes way, and the gap above a row is its own.
      const expected = Math.min(Math.max(Math.ceil((y - 100 - size) / (size + gap)), 0), count, 4);
      expect([y, placeOnRail(y, rows(count), 5)]).toEqual([y, expected]);
    }
  });
  it("is never past the last of four places in a low window", () => {
    expect(placeOnRail(999, rows(4), 4)).toBe(3);
  });
});

describe("the place at a height in the open drawer", () => {
  const rows = [0, 1, 2].map((i) => ({ top: 600 + i * 40, bottom: 639 + i * 40 }));
  const places = (onRail: number) => [590, 625, 665, 705, 725].map((y) => placeInDrawer(y, rows, onRail, 5));
  it("counts on from the rail, and is the drawer's front above the first row", () => {
    expect(places(5)).toEqual([5, 5, 6, 7, 8]);
  });
  it("is the front on the first two rows for one that still has its place on the rail", () => {
    expect(places(4)).toEqual([5, 5, 5, 6, 7]);
  });
});
