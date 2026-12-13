import { describe, expect, it } from "vitest";
import type { Bit, Node } from "@/types";
import {
  getAgingFilter,
  getAgingInputs,
  resolveAgingState,
} from "@/lib/utils/aging";

const DAY = 86_400_000;
const now = Date.UTC(2026, 2, 15, 12);
const OLD = now - 20 * DAY;

let counter = 0;

function node(id: string, parentId: string | null, over: Partial<Node> = {}): Node {
  return {
    id,
    title: id,
    color: "hsl(10, 50%, 50%)",
    icon: "circle",
    deadline: null,
    deadlineAllDay: false,
    mtime: OLD,
    createdAt: OLD,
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

function bit(parentId: string, over: Partial<Bit> = {}): Bit {
  counter += 1;
  return {
    id: `bit-${counter}`,
    title: "Bit",
    description: "",
    icon: "circle",
    deadline: null,
    deadlineAllDay: false,
    priority: null,
    status: "active",
    mtime: OLD,
    createdAt: OLD,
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

function stateOf(id: string, nodes: Node[], bits: Bit[]) {
  return resolveAgingState(getAgingInputs(nodes, bits).get(id), now);
}

const AHEAD = now + 3 * DAY;
const PAST = now - 3 * DAY;

describe("aging thresholds", () => {
  const ageOf = (ms: number) => {
    const b = bit("p", { mtime: now - ms });
    return stateOf(b.id, [node("p", null)], [b]);
  };

  it("keeps a Bit 6 days 23h old fresh", () => {
    expect(ageOf(6 * DAY + 23 * 3_600_000)).toBe("fresh");
  });
  it("makes a Bit exactly 7 days old stagnant", () => {
    expect(ageOf(7 * DAY)).toBe("stagnant");
  });
  it("keeps a Bit 13 days 23h old stagnant", () => {
    expect(ageOf(13 * DAY + 23 * 3_600_000)).toBe("stagnant");
  });
  it("makes a Bit 14 days old neglected", () => {
    expect(ageOf(14 * DAY)).toBe("neglected");
  });
});

describe("Bit pauses", () => {
  it("keeps an old Bit fresh with a deadline ahead", () => {
    const b = bit("p", { deadline: AHEAD });
    expect(stateOf(b.id, [node("p", null)], [b])).toBe("fresh");
  });
  it("keeps an old Bit fresh with a deadline past", () => {
    const b = bit("p", { deadline: PAST });
    expect(stateOf(b.id, [node("p", null)], [b])).toBe("fresh");
  });
  it("keeps a complete old Bit fresh", () => {
    const b = bit("p", { status: "complete" });
    expect(stateOf(b.id, [node("p", null)], [b])).toBe("fresh");
  });
});

describe("live filter", () => {
  it("gives trashed and archived Bits and Nodes no aging input", () => {
    const nodes = [
      node("p", null),
      node("t", "p", { deletedAt: now }),
      node("r", "p", { archivedAt: now }),
    ];
    const bits = [bit("p", { deletedAt: now }), bit("p", { archivedAt: now })];
    const inputs = getAgingInputs(nodes, bits);
    expect(inputs.has("t")).toBe(false);
    expect(inputs.has("r")).toBe(false);
    for (const b of bits) expect(inputs.has(b.id)).toBe(false);
  });

  it("gives a Node or Bit under a trashed parent no input, and one whose parent is not in the read an input", () => {
    const nodes = [node("p", null), node("t", "p", { deletedAt: now }), node("under", "t")];
    const underBit = bit("t");
    const orphanBit = bit("missing");
    const inputs = getAgingInputs([...nodes, node("orphan", "missing")], [underBit, orphanBit]);
    expect(inputs.has("under")).toBe(false);
    expect(inputs.has(underBit.id)).toBe(false);
    expect(inputs.has("orphan")).toBe(true);
    expect(inputs.has(orphanBit.id)).toBe(true);
  });
});

describe("Node aging", () => {
  it("shows system Nodes fresh", () => {
    const inbox = node("i", null, { systemRole: "inbox" });
    const arch = node("v", null, { systemRole: "archive_view" });
    expect(stateOf("i", [inbox, arch], [])).toBe("fresh");
    expect(stateOf("v", [inbox, arch], [])).toBe("fresh");
  });

  it("shows a Node with its own deadline fresh, ahead or past", () => {
    const a = node("a", "root", { deadline: AHEAD });
    const b = node("b", "root", { deadline: PAST });
    const bits = [bit("a"), bit("b")];
    expect(stateOf("a", [a, b], bits)).toBe("fresh");
    expect(stateOf("b", [a, b], bits)).toBe("fresh");
  });

  it("refreshes an L0 Node from a Bit two levels down edited today", () => {
    const nodes = [node("z", null), node("m", "z")];
    expect(stateOf("z", nodes, [bit("m", { mtime: now })])).toBe("fresh");
  });

  it("makes the same tree neglected when everything is 20 days old", () => {
    const nodes = [node("z", null), node("m", "z")];
    expect(stateOf("z", nodes, [bit("m")])).toBe("neglected");
  });

  it("does not refresh a Node from a trashed Bit", () => {
    const nodes = [node("a", "root")];
    const bits = [bit("a"), bit("a", { mtime: now, deletedAt: now })];
    expect(stateOf("a", nodes, bits)).toBe("neglected");
  });

  it("does not refresh a Node from a live Bit under a trashed child Node", () => {
    const nodes = [node("a", "root"), node("t", "a", { deletedAt: now })];
    const bits = [bit("a"), bit("t", { mtime: now })];
    expect(stateOf("a", nodes, bits)).toBe("neglected");
  });

  it("shows an L1 Node fresh when all direct items are complete", () => {
    const nodes = [node("a", "root"), node("c", "a")];
    const bits = [bit("c", { status: "complete" }), bit("a", { status: "complete" })];
    expect(stateOf("a", nodes, bits)).toBe("fresh");
  });

  it("keeps an L0 Node with all-complete items neglected", () => {
    const nodes = [node("z", null)];
    expect(stateOf("z", nodes, [bit("z", { status: "complete" })])).toBe("neglected");
  });
});

describe("Node waiting", () => {
  const a = node("a", "root");

  it("is fresh when every open direct Bit has a deadline ahead", () => {
    const bits = [bit("a", { deadline: AHEAD }), bit("a", { deadline: AHEAD + DAY })];
    expect(stateOf("a", [a], bits)).toBe("fresh");
  });

  it("is neglected when one open Bit has no deadline", () => {
    const bits = [bit("a", { deadline: AHEAD }), bit("a")];
    expect(stateOf("a", [a], bits)).toBe("neglected");
  });

  it("is neglected when one open Bit is past its deadline", () => {
    const bits = [bit("a", { deadline: AHEAD }), bit("a", { deadline: PAST })];
    expect(stateOf("a", [a], bits)).toBe("neglected");
  });

  it("ignores a complete Bit without a deadline", () => {
    const bits = [bit("a", { deadline: AHEAD }), bit("a", { status: "complete" })];
    expect(stateOf("a", [a], bits)).toBe("fresh");
  });

  it("ignores a complete child Node without its own deadline", () => {
    const nodes = [a, node("c", "a")];
    const bits = [bit("a", { deadline: AHEAD }), bit("c", { status: "complete" })];
    expect(stateOf("a", nodes, bits)).toBe("fresh");
  });

  it("is not waiting through a child Node past its own deadline", () => {
    const nodes = [a, node("c", "a", { deadline: PAST })];
    const bits = [bit("a", { deadline: AHEAD }), bit("c")];
    expect(stateOf("a", nodes, bits)).toBe("neglected");
  });

  it("ignores an empty child Node", () => {
    const nodes = [a, node("e", "a")];
    expect(stateOf("a", nodes, [bit("a", { deadline: AHEAD })])).toBe("fresh");
  });

  it("is not waiting through an incomplete child Node without its own deadline", () => {
    const nodes = [a, node("c", "a")];
    const bits = [bit("c", { deadline: AHEAD })];
    expect(stateOf("a", nodes, bits)).toBe("neglected");
  });

  it("waits through an incomplete child Node with its own deadline ahead", () => {
    const nodes = [a, node("c", "a", { deadline: AHEAD })];
    const bits = [bit("c")];
    expect(stateOf("a", nodes, bits)).toBe("fresh");
  });

  it("is neglected with an empty child Node and one open Bit without deadline", () => {
    const nodes = [a, node("e", "a")];
    expect(stateOf("a", nodes, [bit("a")])).toBe("neglected");
  });

  it("counts an all-day deadline due today as ahead", () => {
    const d = new Date(now);
    const today = new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
    const bits = [bit("a", { deadline: today, deadlineAllDay: true })];
    expect(stateOf("a", [a], bits)).toBe("fresh");
  });

  it("does not count an all-day deadline from the day before", () => {
    const d = new Date(now);
    const yesterday = new Date(d.getFullYear(), d.getMonth(), d.getDate() - 1).getTime();
    const bits = [bit("a", { deadline: yesterday, deadlineAllDay: true })];
    expect(stateOf("a", [a], bits)).toBe("neglected");
  });

  it("lets an L0 Node wait when all its open items wait", () => {
    const z = node("z", null);
    expect(stateOf("z", [z], [bit("z", { deadline: AHEAD })])).toBe("fresh");
  });
});

describe("resolveAgingState", () => {
  it("returns fresh for a missing input", () => {
    expect(resolveAgingState(undefined, now)).toBe("fresh");
  });
});

describe("getAgingFilter", () => {
  it("maps aging states to the expected filter strings", () => {
    expect(getAgingFilter("fresh")).toBe("saturate(1)");
    expect(getAgingFilter("stagnant")).toBe("saturate(0.5) brightness(0.9)");
    expect(getAgingFilter("neglected")).toBe("saturate(0.2) brightness(0.75)");
  });
});
