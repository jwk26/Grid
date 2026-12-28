import { describe, expect, it } from "vitest";
import { baseEntities } from "@/lib/db/boundary-cases";
import { buildNodeTitlePath } from "@/lib/db/read-helpers";
import { getAgingInputs } from "@/lib/utils/aging";
import { getNodeCompletions, getNodeCounts } from "@/lib/utils/completion";
import { idsInside } from "@/lib/utils/ids-inside";
import { listPull } from "@/lib/utils/pull-deadlines";
import { hasLeftOfMove } from "@/lib/utils/trash-move";
import type { Bit, Node } from "@/types";

// Two moves that are not settled can show two projects each inside the other (Phase 70 mi-1): A and B here,
// each with a task. Every walk along the parents ends, and what is outside the loop reads as ever.

const node = (id: string, parentId: string | null, extra: Partial<Node> = {}) =>
  ({ ...baseEntities.node, systemRole: null, deadline: null, deletedAt: null, archivedAt: null, id, title: id, parentId, level: 1, ...extra }) as Node;
const bit = (id: string, parentId: string, extra: Partial<Bit> = {}) =>
  ({ ...baseEntities.bit, deadline: null, status: "active", deletedAt: null, archivedAt: null, id, title: id, parentId, ...extra }) as Bit;

const nodes = [node("A", "B", { mtime: 1 }), node("B", "A", { mtime: 2 }), node("O", null, { level: 0, mtime: 3 }), node("in", "O", { mtime: 4 })];
const bits = [bit("a", "A", { status: "complete", mtime: 5 }), bit("b", "B", { mtime: 6 }), bit("o", "in", { status: "complete", mtime: 7 })];
const LATE = new Date(2026, 5, 20).getTime();
const due = (day: number | null) => ({ deadline: day, deadlineAllDay: true });

describe("a loop of parents", () => {
  it("path of titles", () => {
    expect(buildNodeTitlePath("A", new Map(nodes.map((one) => [one.id, one])))).toEqual(["B", "A"]);
    expect(buildNodeTitlePath("in", new Map(nodes.map((one) => [one.id, one])))).toEqual(["O", "in"]);
  });

  it("counts and completion", () => {
    const counts = getNodeCounts(nodes, bits);
    expect([...counts.keys()].sort()).toEqual(["A", "B", "O", "in"]);
    expect(counts.get("O")).toEqual({ done: 1, counted: 1, allDone: true });
    expect(getNodeCompletions(nodes, bits).get("in")).toBe("complete");
  });

  it("aging", () => {
    const inputs = getAgingInputs(nodes, bits);
    expect(inputs.get("A")).toMatchObject({ kind: "age", age: 6 });
    expect(inputs.get("O")).toMatchObject({ kind: "age", age: 7 });
  });

  it("what is inside: each once, and never the project itself", () => {
    expect(idsInside("A", nodes, bits)).toEqual(["a", "B", "b"]);
    expect(idsInside("O", nodes, bits)).toEqual(["in", "o"]);
  });

  it("the pulling window's list, for one of the two and for another project", () => {
    const late = [...nodes.map((one) => ({ ...one, ...due(LATE) })), node("late", "O", due(LATE))];
    const rows = { nodes: late, bits: [], chunks: [] };
    const change = { before: due(null), due: due(LATE - 5 * 86_400_000), rows };
    expect(listPull({ table: "nodes", id: "A" }, change).map(({ id }) => id)).toEqual(["B"]);
    expect(listPull({ table: "nodes", id: "O" }, change).map(({ id }) => id).sort()).toEqual(["in", "late"]);
  });

  it("what is left of a move to Trash", () => {
    const trashed = [bit("gone", "A", { deletedAt: 100 })];
    expect(hasLeftOfMove("O", 100, nodes, trashed)).toBe(false);
    expect(hasLeftOfMove("B", 100, nodes, trashed)).toBe(true);
  });
});
