import { describe, expect, it } from "vitest";
import { baseEntities } from "@/lib/db/boundary-cases";
import type { Bit, Node } from "@/types";
import { idsInside } from "./ids-inside";

const countInside = (...args: Parameters<typeof idsInside>) => idsInside(...args).length;

const node = (id: string, parentId: string | null, over: Partial<Node> = {}) =>
  ({ ...baseEntities.node, id, parentId, deletedAt: null, archivedAt: null, ...over }) as Node;
const bit = (id: string, parentId: string, over: Partial<Bit> = {}) =>
  ({ ...baseEntities.bit, id, parentId, deletedAt: null, archivedAt: null, ...over }) as Bit;

describe("idsInside", () => {
  it("counts the Nodes and Bits at every depth, not the Node itself", () => {
    const nodes = [node("a", null), node("b", "a"), node("c", "b"), node("other", null)];
    const bits = [bit("1", "a"), bit("2", "b"), bit("3", "c"), bit("4", "other")];
    expect(countInside("a", nodes, bits)).toBe(5);
    expect(countInside("c", nodes, bits)).toBe(1);
  });

  it("leaves out items already in Trash or Archive", () => {
    const nodes = [node("a", null), node("b", "a", { deletedAt: 5 }), node("c", "a", { archivedAt: 5 }), node("d", "a")];
    const bits = [bit("1", "a", { deletedAt: 5 }), bit("2", "a", { archivedAt: 5 }), bit("3", "b", { deletedAt: 5 }), bit("4", "d")];
    expect(countInside("a", nodes, bits)).toBe(2);
  });

  it("is 0 for a Node with nothing live inside", () => {
    expect(countInside("a", [node("a", null)], [])).toBe(0);
  });
});
