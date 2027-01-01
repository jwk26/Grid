import { describe, expect, it } from "vitest";
import { GRID_COLS, GRID_ROWS } from "@/lib/constants";
import type { GridDropData } from "@/lib/grid-dnd";
import type { Bit, Node } from "@/types";
import { dropAnswer, type DropFacts } from "./drop-answer";

const node = (id: string, parentId: string | null, x: number, y: number, more: Partial<Node> = {}) =>
  // The stored level is wrong on purpose: after an optimistic move it is old, so the links count.
  ({ id, title: id, parentId, x, y, level: 9, systemRole: null, hiddenFromGrid: false, deletedAt: null, archivedAt: null, ...more }) as Node;
const bit = (id: string, parentId: string, x: number, y: number, more: Partial<Bit> = {}) =>
  ({ id, title: id, parentId, x, y, status: "active", deletedAt: null, archivedAt: null, ...more }) as Bit;

const fill = (parentId: string, count: number) =>
  Array.from({ length: count }, (_, i) => bit(`${parentId}-${i}`, parentId, i % GRID_COLS, Math.floor(i / GRID_COLS)));

// Home: site (0,0) and trip (1,0). In site: design (2,0) with icons, dev (3,0), the tasks copy (5,0) and done (6,0).
const FACTS: DropFacts = {
  nodes: [
    node("site", null, 0, 0),
    node("trip", null, 1, 0),
    node("inbox", null, 0, 0, { systemRole: "inbox", hiddenFromGrid: true }),
    node("design", "site", 2, 0),
    node("dev", "site", 3, 0),
    node("icons", "design", 0, 0),
  ],
  bits: [bit("copy", "site", 5, 0), bit("done", "site", 6, 0, { status: "complete" })],
};
const cell = (x: number, y: number, parentId: string | null = "site"): GridDropData => ({ kind: "grid-cell", parentId, x, y });
const card = (targetNodeId: string): GridDropData => ({ kind: "grid-node-drop", targetNodeId });
const path = (targetNodeId: string | null): GridDropData => ({ kind: "grid-breadcrumb-drop", targetNodeId });
const COPY = { id: "copy", type: "bit" } as const;
const DEV = { id: "dev", type: "node" } as const;
const DESIGN = { id: "design", type: "node" } as const;

describe("dropAnswer in a cell", () => {
  it("moves a card into an empty cell, one that a wide task only covers too", () => {
    expect(dropAnswer(DEV, cell(7, 0), FACTS)).toEqual({ kind: "move", cell: { x: 7, y: 0 } });
  });

  it("knows the card's own cell", () => {
    expect(dropAnswer(COPY, cell(5, 0), FACTS)).toEqual({ kind: "origin", cell: { x: 5, y: 0 } });
    expect(dropAnswer(DEV, cell(3, 0), FACTS)).toEqual({ kind: "origin", cell: { x: 3, y: 0 } });
  });

  it.each([["copy", 5], ["done", 6]] as const)("takes nothing where the task %s stands, a finished one too", (id, x) => {
    expect(dropAnswer(DEV, cell(x, 0), FACTS)).toEqual({ kind: "taken", cell: { x, y: 0 }, by: { id, title: id } });
  });

  it("goes into the project that stands in the cell, and names its cell", () => {
    expect(dropAnswer(COPY, cell(2, 0), FACTS)).toEqual({ kind: "into", into: { id: "design", title: "design" }, cell: { x: 2, y: 0 } });
  });

  it("does not see what is hidden, in Trash or in the Archive", () => {
    const facts = { nodes: [...FACTS.nodes, node("gone", "site", 8, 0, { deletedAt: 1 }), node("old", "site", 9, 0, { archivedAt: 1 })], bits: FACTS.bits };
    expect(dropAnswer(COPY, cell(8, 0), facts).kind).toBe("move");
    expect(dropAnswer(COPY, cell(9, 0), facts).kind).toBe("move");
  });

  it("answers nothing for a cell of a Grid that the card is not on any more", () => {
    expect(dropAnswer(COPY, cell(5, 5, "trip"), FACTS)).toEqual({ kind: "none" });
  });
});

describe("dropAnswer into a project", () => {
  it("takes a card by its own place, wherever the pointer found it", () => {
    expect(dropAnswer(COPY, card("design"), FACTS)).toEqual({ kind: "into", into: { id: "design", title: "design" }, cell: { x: 2, y: 0 } });
    // A segment of the path has no cell here.
    expect(dropAnswer(COPY, path("trip"), FACTS)).toEqual({ kind: "into", into: { id: "trip", title: "trip" }, cell: null });
    expect(dropAnswer(DEV, path(null), FACTS)).toEqual({ kind: "into", into: { id: null, title: null }, cell: null });
  });

  it("answers nothing for a task over Home, and for a project that has gone or is built in", () => {
    expect(dropAnswer(COPY, path(null), FACTS)).toEqual({ kind: "none" });
    expect(dropAnswer(COPY, card("nowhere"), FACTS)).toEqual({ kind: "none" });
    expect(dropAnswer(COPY, card("inbox"), FACTS)).toEqual({ kind: "none" });
    const trashed = { ...FACTS, nodes: FACTS.nodes.map((item) => (item.id === "design" ? { ...item, deletedAt: 1 } : item)) };
    expect(dropAnswer(COPY, card("design"), trashed)).toEqual({ kind: "none" });
  });

  it("refuses a full Grid at its last cell, not one before", () => {
    const all = GRID_COLS * GRID_ROWS;
    const refused = { kind: "refused", reason: "full", into: { id: "design", title: "design" }, cell: { x: 2, y: 0 } };
    const without = { ...FACTS, nodes: FACTS.nodes.filter(({ id }) => id !== "icons") };
    expect(dropAnswer(COPY, card("design"), { ...without, bits: [...FACTS.bits, ...fill("design", all)] })).toEqual(refused);
    expect(dropAnswer(COPY, card("design"), { ...without, bits: [...FACTS.bits, ...fill("design", all - 1)] }).kind).toBe("into");
  });

  it("does not count the hidden built-in projects of Home", () => {
    const home = Array.from({ length: GRID_COLS * GRID_ROWS - 3 }, (_, i) => node(`h${i}`, null, (i + 2) % GRID_COLS, Math.floor((i + 2) / GRID_COLS)));
    const nodes = [...FACTS.nodes, ...home];
    expect(dropAnswer(DEV, path(null), { ...FACTS, nodes }).kind).toBe("into");
    nodes.push(node("last", null, GRID_COLS - 1, GRID_ROWS - 1));
    expect(dropAnswer(DEV, path(null), { ...FACTS, nodes })).toMatchObject({ kind: "refused", reason: "full" });
  });

  it("refuses a project inside itself", () => {
    expect(dropAnswer(DESIGN, card("icons"), FACTS)).toMatchObject({ kind: "refused", reason: "itself" });
    expect(dropAnswer(DESIGN, card("design"), FACTS)).toMatchObject({ kind: "refused", reason: "itself" });
  });

  it("refuses a move below the deepest level, by what is inside the card too", () => {
    // dev alone fits beside icons, the deepest level; design, which holds icons, does not.
    expect(dropAnswer(DEV, card("design"), FACTS).kind).toBe("into");
    expect(dropAnswer(DEV, card("icons"), FACTS)).toMatchObject({ kind: "refused", reason: "deep" });
    // Neither is on the deepest level: what is inside would reach below it.
    expect(dropAnswer(DESIGN, card("dev"), FACTS)).toMatchObject({ kind: "refused", reason: "tall" });
    expect(dropAnswer(DESIGN, path("trip"), FACTS).kind).toBe("into");
    expect(dropAnswer(COPY, card("icons"), FACTS).kind).toBe("into");
  });

  it("counts what is inside in Trash and in the Archive, as the server does", () => {
    for (const gone of [{ deletedAt: 1 }, { archivedAt: 1 }]) {
      const nodes = FACTS.nodes.map((item) => (item.id === "icons" ? { ...item, ...gone } : item));
      expect(dropAnswer(DESIGN, card("dev"), { ...FACTS, nodes })).toMatchObject({ kind: "refused", reason: "tall" });
    }
  });

  it("says why it can never go before it says that there is no room now", () => {
    const facts = { ...FACTS, bits: [...FACTS.bits, ...fill("dev", GRID_COLS * GRID_ROWS)] };
    expect(dropAnswer(DESIGN, card("dev"), facts)).toMatchObject({ reason: "tall" });
  });
});

describe("dropAnswer for the rest", () => {
  it("never moves a built-in project", () => {
    expect(dropAnswer({ id: "inbox", type: "node" }, cell(7, 0, null), FACTS)).toEqual({ kind: "none" });
  });

  it("answers nothing without a target, or for a card that has gone", () => {
    expect(dropAnswer(COPY, undefined, FACTS)).toEqual({ kind: "none" });
    expect(dropAnswer({ id: "lost", type: "bit" }, cell(7, 0), FACTS)).toEqual({ kind: "none" });
    const trashed = { ...FACTS, nodes: FACTS.nodes.map((item) => (item.id === "dev" ? { ...item, deletedAt: 1 } : item)) };
    expect(dropAnswer(DEV, cell(7, 0), trashed)).toEqual({ kind: "none" });
  });
});

describe("dropAnswer among the Favorites", () => {
  const favorites = (place: number): GridDropData => ({ kind: "grid-favorite-drop", place });
  const facts = { ...FACTS, nodes: FACTS.nodes.map((one) => ({ ...one, favoriteOrder: one.id === "design" ? 0 : null })) };
  it("takes a project at its place, at any depth", () => {
    expect(dropAnswer(DEV, favorites(2), facts)).toEqual({ kind: "favorite", place: 2 });
    expect(dropAnswer({ id: "icons", type: "node" }, favorites(0), facts)).toEqual({ kind: "favorite", place: 0 });
  });
  it("answers nothing for a task, a Favorite, a built-in project and one that was trashed or archived meanwhile", () => {
    const gone = (more: Partial<Node>) => ({ ...facts, nodes: facts.nodes.map((one) => (one.id === "dev" ? { ...one, ...more } : one)) });
    for (const [one, of] of [[COPY, facts], [DESIGN, facts], [{ id: "inbox", type: "node" }, facts], [DEV, gone({ deletedAt: 1 })], [DEV, gone({ archivedAt: 1 })]] as const) {
      expect(dropAnswer(one, favorites(0), of)).toEqual({ kind: "none" });
    }
  });
});
