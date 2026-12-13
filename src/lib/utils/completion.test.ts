import { describe, expect, it } from "vitest";
import type { Bit, Node } from "@/types";
import { getNodeCompletions } from "@/lib/utils/completion";

let counter = 0;
const T = 1_700_000_000_000;

function node(id: string, parentId: string | null, over: Partial<Node> = {}): Node {
  return {
    id,
    title: id,
    color: "hsl(10, 50%, 50%)",
    icon: "circle",
    deadline: null,
    deadlineAllDay: false,
    mtime: T,
    createdAt: T,
    version: 1,
    parentId,
    level: parentId === null ? 0 : 1,
    x: 0,
    y: 0,
    deletedAt: null,
    archivedAt: null,
    systemRole: null,
    hiddenFromGrid: false,
    pastDeadlineDismissed: false,
    favoriteOrder: null,
    ...over,
  };
}

function bit(parentId: string, status: Bit["status"], over: Partial<Bit> = {}): Bit {
  counter += 1;
  return {
    id: `bit-${counter}`,
    title: "Bit",
    description: "",
    icon: "circle",
    deadline: null,
    deadlineAllDay: false,
    priority: null,
    status,
    mtime: T,
    createdAt: T,
    version: 1,
    parentId,
    x: 0,
    y: 0,
    deletedAt: null,
    archivedAt: null,
    pastDeadlineDismissed: false,
    ...over,
  };
}

describe("getNodeCompletions", () => {
  it("marks a Node with no items as empty", () => {
    const m = getNodeCompletions([node("a", "root")], []);
    expect(m.get("a")).toBe("empty");
  });

  it("marks a Node complete when all direct Bits are complete", () => {
    const m = getNodeCompletions([node("a", "root")], [bit("a", "complete"), bit("a", "complete")]);
    expect(m.get("a")).toBe("complete");
  });

  it("marks a Node incomplete when one Bit is active", () => {
    const m = getNodeCompletions([node("a", "root")], [bit("a", "complete"), bit("a", "active")]);
    expect(m.get("a")).toBe("incomplete");
  });

  it("counts a complete child Node as complete two levels down", () => {
    const nodes = [node("a", "root", { level: 1 }), node("b", "a", { level: 2 })];
    const m = getNodeCompletions(nodes, [bit("b", "complete"), bit("a", "complete")]);
    expect(m.get("b")).toBe("complete");
    expect(m.get("a")).toBe("complete");
  });

  it("makes an ancestor incomplete when a deep child Node has one active Bit", () => {
    const nodes = [node("a", "root", { level: 1 }), node("b", "a", { level: 2 })];
    const m = getNodeCompletions(nodes, [bit("b", "active"), bit("b", "complete"), bit("a", "complete")]);
    expect(m.get("b")).toBe("incomplete");
    expect(m.get("a")).toBe("incomplete");
  });

  it("leaves an empty child Node out of the count", () => {
    const nodes = [node("a", "root", { level: 1 }), node("e", "a", { level: 2 })];
    const m = getNodeCompletions(nodes, [bit("a", "complete")]);
    expect(m.get("e")).toBe("empty");
    expect(m.get("a")).toBe("complete");
  });

  it("treats a child Node holding only an empty Node as empty and leaves it out", () => {
    const nodes = [
      node("a", "root", { level: 1 }),
      node("b", "a", { level: 2 }),
      node("c", "b", { level: 2 }),
    ];
    const m = getNodeCompletions(nodes, [bit("a", "complete")]);
    expect(m.get("c")).toBe("empty");
    expect(m.get("b")).toBe("empty");
    expect(m.get("a")).toBe("complete");
  });

  it("does not count trashed or archived Bits and child Nodes", () => {
    const nodes = [
      node("a", "root", { level: 1 }),
      node("t", "a", { level: 2, deletedAt: T }),
      node("r", "a", { level: 2, archivedAt: T }),
    ];
    const bits = [
      bit("a", "active", { deletedAt: T }),
      bit("a", "active", { archivedAt: T }),
      bit("t", "active"),
      bit("r", "active"),
      bit("a", "complete"),
    ];
    const m = getNodeCompletions(nodes, bits);
    expect(m.get("a")).toBe("complete");
    expect(m.has("t")).toBe(false);
    expect(m.has("r")).toBe(false);
  });

  it("never marks a level 0 Node complete", () => {
    const m = getNodeCompletions([node("z", null)], [bit("z", "complete")]);
    expect(m.get("z")).toBe("incomplete");
  });

  it("marks a level 0 Node with nothing as empty", () => {
    const m = getNodeCompletions([node("z", null)], []);
    expect(m.get("z")).toBe("empty");
  });
});
