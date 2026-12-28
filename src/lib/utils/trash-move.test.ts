import { describe, expect, it } from "vitest";
import { baseEntities } from "@/lib/db/boundary-cases";
import type { Bit, Node } from "@/types";
import { hasLeftOfMove } from "./trash-move";

const T = 100_000;
const node = (id: string, parentId: string | null, deletedAt: number | null) => ({ ...baseEntities.node, id, parentId, deletedAt }) as Node;
const bit = (id: string, parentId: string, deletedAt: number | null) => ({ ...baseEntities.bit, id, parentId, deletedAt }) as Bit;
const left = (nodes: Node[], bits: Bit[] = []) => hasLeftOfMove("home", T, nodes, bits);

describe("hasLeftOfMove", () => {
  it("the project itself, sent by this move, and not by a later one", () => {
    expect(left([node("home", null, T)])).toBe(true);
    expect(left([node("home", null, T + 1)])).toBe(false);
    expect(left([node("home", null, null)])).toBe(false);
  });

  it("the project back alone, with something of the move still in Trash at any depth", () => {
    const back = node("home", null, null);
    expect(left([back], [bit("task", "home", T)])).toBe(true);
    expect(left([back, node("move", "home", null)], [bit("quote", "move", T)])).toBe(true);
    expect(left([back, node("move", "home", T)])).toBe(true);
    expect(left([back, node("move", "home", null)], [bit("quote", "move", null)])).toBe(false);
  });

  it.each([[T - 5000, true], [T - 5001, false], [T + 1, false]])("an item sent at %i: %s", (deletedAt, expected) => {
    expect(left([node("home", null, null)], [bit("task", "home", deletedAt)])).toBe(expected);
  });

  it("leaves out what lies in a project that went to Trash again later, and what is outside", () => {
    expect(left([node("home", null, null), node("move", "home", T + 9)], [bit("quote", "move", T)])).toBe(false);
    expect(left([node("home", null, T + 9)], [bit("task", "home", T)])).toBe(false);
    expect(left([node("home", null, null), node("other", null, null)], [bit("task", "other", T)])).toBe(false);
    expect(left([], [bit("task", "home", T)])).toBe(false);
  });
});
