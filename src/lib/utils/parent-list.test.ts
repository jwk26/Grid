import { describe, expect, it } from "vitest";
import { GRID_COLS, GRID_ROWS } from "@/lib/constants";
import { baseEntities } from "@/lib/db/boundary-cases";
import type { Bit, Node } from "@/types";
import { livingTrail, parentSections, readParents } from "./parent-list";

const node = (id: string, more: Partial<Node> = {}): Node => ({
  ...baseEntities.node, id, title: id, parentId: null, level: 0, systemRole: null, deletedAt: null, archivedAt: null, mtime: 0, x: 0, y: 0, ...more,
});
const bit = (id: string, more: Partial<Bit> = {}): Bit => ({ ...baseEntities.bit, id, title: id, deletedAt: null, archivedAt: null, ...more });

const nodes = [
  node("work", { mtime: 1, x: 3, y: 1 }),
  node("home", { mtime: 9, x: 5, y: 0 }),
  node("site", { parentId: "work", level: 1, mtime: 8 }),
  node("blog", { parentId: "site", level: 2, mtime: 7, title: "My Site blog" }),
  node("read", { mtime: 2, x: 1, y: 1 }),
];
const list = (place: string | null, text = "", from = nodes, bits: Bit[] = []) =>
  parentSections(readParents(from, bits), place, text).map(({ key, rows }) => [key, rows.map((row) => row.key)]);

describe("the parent list", () => {
  it("shows the three edited last, then everything on Home in the order of its Grid", () => {
    expect(list(null)).toEqual([
      ["recent", ["recent:home", "recent:site", "recent:blog"]],
      ["browse", ["browse:home", "browse:read", "browse:work"]],
    ]);
  });

  it("shows what is inside a project, down to level 2", () => {
    expect(list("work")).toEqual([["browse", ["browse:site"]]]);
    expect(list("site")).toEqual([["browse", ["browse:blog"]]]);
    const parents = readParents(nodes, []);
    expect(["work", "site", "blog"].map((id) => parents.byId.get(id)?.holdsProjects)).toEqual([true, true, false]);
  });

  it("finds projects at every level from wherever it is, the ones that start with the text first", () => {
    expect(list("work", " SITE ")).toEqual([["found", ["found:site", "found:blog"]]]);
    const [{ rows }] = parentSections(readParents(nodes, []), null, "blog");
    expect(rows[0]).toMatchObject({ hasPath: true, project: { path: ["work", "site"] } });
    expect(list(null, "my siteblog")).toEqual([["found", ["found:blog"]]]);
    const spaced = [node("loose", { title: "휴가 지원", mtime: 9 }), node("typed", { title: "구운 가지" })];
    expect(list(null, "가지", spaced)).toEqual([["found", ["found:typed", "found:loose"]]]);
    expect(list(null, "nothing")).toEqual([]);
  });

  it("does not count the project of the task that is edited as full, for that task alone", () => {
    const taken = Array.from({ length: GRID_COLS * GRID_ROWS }, (_, at) => bit(`b${at}`, { parentId: "read", x: at % GRID_COLS, y: Math.floor(at / GRID_COLS) }));
    expect(readParents(nodes, taken).byId.get("read")?.isFull).toBe(true);
    expect(readParents(nodes, taken, "work").byId.get("read")?.isFull).toBe(true);
    expect(readParents(nodes, taken, "read").byId.get("read")?.isFull).toBe(false);
  });

  it("leaves out system, trashed and archived Nodes and what lies under them", () => {
    const more = [
      node("inbox", { systemRole: "inbox" }),
      node("gone", { deletedAt: 1 }), node("in-gone", { parentId: "gone", level: 1 }),
      node("kept", { archivedAt: 1 }), node("in-kept", { parentId: "kept", level: 1 }),
      node("lost", { parentId: "absent", level: 1 }),
    ];
    expect(list(null, "", [node("only"), ...more])).toEqual([["recent", ["recent:only"]], ["browse", ["browse:only"]]]);
    expect(list(null, "", more)).toEqual([]);
  });

  it("knows a full Grid by its cells, tasks and projects together", () => {
    const cells = Array.from({ length: GRID_COLS * GRID_ROWS }, (_, i) => ({ x: i % GRID_COLS, y: Math.floor(i / GRID_COLS) }));
    const fill = cells.slice(1).map((cell, i) => bit(`b${i}`, { parentId: "work", ...cell }));
    // The project in it stands on the first cell.
    expect(readParents(nodes, fill).byId.get("work")).toMatchObject({ isFull: true, holdsProjects: true });
    expect(readParents(nodes, fill.slice(1)).byId.get("work")?.isFull).toBe(false);
  });

  it("goes back to the nearest list that is still there", () => {
    const step = (id: string) => ({ id, text: "", key: null });
    const trail = [step("work"), step("site")];
    expect(livingTrail(readParents(nodes, []), trail)).toBe(trail);
    expect(livingTrail(readParents(nodes.filter(({ id }) => id !== "site"), []), trail)).toEqual([trail[0]]);
    expect(livingTrail(readParents([], []), trail)).toEqual([]);
    // Gone into from a search, the last has nothing to do with the one before it.
    const other = [step("home"), step("site")];
    expect(livingTrail(readParents(nodes.filter(({ id }) => id !== "home"), []), other)).toEqual([other[1]]);
  });
});

describe("the projects that can become Favorites", () => {
  const favorites = (all: Node[], place: string | null = null, text = "") => {
    const parents = readParents(all, [], null, true);
    return { parents, rows: parentSections(parents, place, text).map(({ key, rows }) => [key, rows.map((row) => row.key)]) };
  };
  const withFavorites = (...ids: string[]) => nodes.map((one) => (ids.includes(one.id) ? { ...one, favoriteOrder: ids.indexOf(one.id) } : one));

  it("leaves out those that are, in every group, and finds what is inside one by typing", () => {
    expect(favorites(withFavorites("home", "work")).rows).toEqual([
      ["recent", ["recent:site", "recent:blog", "recent:read"]],
      ["browse", ["browse:read"]],
    ]);
    expect(favorites(withFavorites("home", "work"), null, "site").rows).toEqual([["found", ["found:site", "found:blog"]]]);
    expect(favorites(withFavorites("home"), null, "home").rows).toEqual([]);
    // Its path still names the Favorite that it lies in.
    expect(favorites(withFavorites("work")).parents.byId.get("blog")?.path).toEqual(["work", "site"]);
  });

  it("leads into a project only when it directly holds one that can be chosen", () => {
    const holds = (...ids: string[]) => ["work", "site", "read"].map((id) => favorites(withFavorites(...ids)).parents.byId.get(id)?.holdsProjects);
    expect(holds()).toEqual([true, true, false]);
    expect(holds("site")).toEqual([false, undefined, false]);
    expect(holds("blog")).toEqual([true, false, false]);
  });

  it("calls no project full", () => {
    const taken = Array.from({ length: GRID_COLS * GRID_ROWS }, (_, at) => bit(`b${at}`, { parentId: "read", x: at % GRID_COLS, y: Math.floor(at / GRID_COLS) }));
    expect(readParents(nodes, taken, null, true).byId.get("read")?.isFull).toBe(false);
  });

  it("tells no project from none left", () => {
    const left = (all: Node[]) => [favorites(all).parents.hasProjects, favorites(all).parents.byId.size];
    expect(left([])).toEqual([false, 0]);
    expect(left([node("inbox", { systemRole: "inbox" })])).toEqual([false, 0]);
    expect(left(withFavorites("work", "home", "site", "blog", "read"))).toEqual([true, 0]);
  });
});
