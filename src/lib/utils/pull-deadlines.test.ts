import { describe, expect, it } from "vitest";
import { baseEntities } from "@/lib/db/boundary-cases";
import { getNodeCompletions } from "@/lib/utils/completion";
import type { Bit, Chunk, Node } from "@/types";
import { isMovedEarlier, isPulled, listPull, pullOf, type LiveRows } from "./pull-deadlines";

const at = (day: number, hour?: number, minute = 0) =>
  hour === undefined
    ? { deadline: new Date(2027, 0, day).getTime(), deadlineAllDay: true }
    : { deadline: new Date(2027, 0, day, hour, minute).getTime(), deadlineAllDay: false };
type Date_ = ReturnType<typeof at>;
const NONE = { deadline: null, deadlineAllDay: false };
let cell = 0;
const node = (id: string, parentId: string | null, due: Date_ | null, over: Partial<Node> = {}) =>
  ({ ...baseEntities.node, id, title: id, parentId, level: parentId === null ? 0 : 1, x: 0, y: (cell += 1), deletedAt: null, archivedAt: null, systemRole: null, ...(due ?? NONE), ...over }) as Node;
const bit = (id: string, parentId: string, due: Date_ | null, over: Partial<Bit> = {}) =>
  ({ ...baseEntities.bit, id, title: id, parentId, status: "active", x: 9, y: (cell += 1), deletedAt: null, archivedAt: null, ...(due ?? NONE), ...over }) as Bit;
const step = (id: string, parentId: string, due: Date_ | null, over: Partial<Chunk> = {}) =>
  ({ ...baseEntities.chunk, id, title: id, parentId, status: "incomplete", order: (cell += 1), time: due?.deadline ?? null, timeAllDay: due?.deadlineAllDay ?? false, ...over }) as Chunk;

const ITEM = { table: "nodes", id: "P" } as const;
const ids = (list: { id: string }[]) => list.map(({ id }) => id);
const list = (rows: Partial<LiveRows>, due: Date_ = at(16), before: Date_ | typeof NONE = at(27)) =>
  listPull(ITEM, { before, due, rows: { nodes: [node("P", null, at(27)), ...(rows.nodes ?? [])], bits: rows.bits ?? [], chunks: rows.chunks ?? [] } });

describe("isMovedEarlier", () => {
  it.each([
    ["an earlier day", at(16), at(27), true],
    ["a first deadline", at(16), NONE, true],
    ["a later day", at(28), at(27), false],
    ["the same", at(27), at(27), false],
    ["cleared", NONE, at(27), false],
    ["an hour on a day that was all day", at(27, 14), at(27), true],
    ["all day in place of an hour", at(27), at(27, 14), false],
    ["an earlier hour", at(27, 13), at(27, 14), true],
  ])("%s", (_name, due, before, expected) => expect(isMovedEarlier(due, before)).toBe(expected));
});

describe("listPull", () => {
  it("goes down the chain of what is later, tasks first, each with its steps, down to the last level", () => {
    const rows = {
      nodes: [node("sub", "P", at(23)), node("deep", "sub", at(22)), node("deepest", "deep", at(21))],
      bits: [bit("task", "P", at(22)), bit("in-sub", "sub", at(21)), bit("in-deepest", "deepest", at(20))],
      chunks: [step("step", "task", at(20)), step("deep-step", "in-deepest", at(19))],
    };
    const found = list(rows);
    expect(found.map(({ id, depth, above }) => [id, depth, above])).toEqual([
      ["task", 0, null], ["step", 1, "task"],
      ["sub", 0, null], ["in-sub", 1, "sub"], ["deep", 1, "sub"], ["deepest", 2, "deep"], ["in-deepest", 3, "deepest"], ["deep-step", 4, "in-deepest"],
    ]);
    expect(found.every(({ to }) => to.deadline === at(16).deadline && to.deadlineAllDay)).toBe(true);
  });

  it("stands as on the Grid by row and then column, and steps by their order", () => {
    const bits = [bit("c", "P", at(20), { x: 9, y: 4 }), bit("b", "P", at(25), { x: 12, y: 2 }), bit("a", "P", at(22), { x: 9, y: 2 })];
    const chunks = [step("2", "a", at(18), { order: 2 }), step("1", "a", at(19), { order: 1 })];
    expect(ids(list({ bits, chunks }))).toEqual(["a", "1", "2", "b", "c"]);
  });

  it("stands projects as on the Grid too, with their title and look", () => {
    const nodes = [node("b", "P", at(20), { x: 1, y: 4 }), node("a", "P", at(20), { x: 0, y: 4, title: "주방", icon: "Utensils", color: "c" }), node("first", "P", at(20), { x: 5, y: 1 })];
    const found = list({ nodes });
    expect(ids(found)).toEqual(["first", "a", "b"]);
    expect(found[1]).toMatchObject({ title: "주방", look: { icon: "Utensils", color: "c" } });
    expect(list({ bits: [bit("t", "P", at(20))] })[0].look).toBeNull();
  });

  it("leaves out what is in Trash or the Archive, with what is inside it", () => {
    const gone = [{ deletedAt: 1 }, { archivedAt: 1 }];
    const nodes = gone.map((over, i) => node(`n${i}`, "P", at(20), over));
    const bits = [...gone.map((over, i) => bit(`b${i}`, "P", at(20), over)), bit("inside", "n0", at(20))];
    expect(list({ nodes, bits, chunks: [step("s", "b1", at(20))] })).toEqual([]);
  });

  it("ends an all-day date as the database does, a day after it began, on a day of 25 hours too", () => {
    // The clocks go back on 7 November 2027 in New York, so the day's last hour is past that end.
    const zone = process.env.TZ;
    process.env.TZ = "America/New_York";
    try {
      const day = (n: number, hour?: number, minute = 0) => ({ deadline: new Date(2027, 10, n, hour ?? 0, minute).getTime(), deadlineAllDay: hour === undefined });
      const found = list({ bits: [bit("t", "P", day(10, 23, 30))] }, day(7), day(20));
      expect(found[0].to).toEqual(day(7));
    } finally {
      process.env.TZ = zone;
      if (zone === undefined) delete process.env.TZ;
    }
  });

  it("leaves out what is finished, early enough or undated, with everything inside it", () => {
    const rows = {
      nodes: [node("done", "P", at(23)), node("undated", "P", null), node("early", "P", at(14)), node("empty", "P", at(23))],
      bits: [
        bit("finished", "P", at(22), { status: "complete" }), bit("no-date", "P", null), bit("on-the-day", "P", at(16)),
        bit("done-1", "done", at(22), { status: "complete" }), bit("in-undated", "undated", at(22)), bit("in-early", "early", at(22)),
      ],
      chunks: [step("of-finished", "finished", at(20)), step("of-no-date", "no-date", at(20)), step("of-on-the-day", "on-the-day", at(20))],
    };
    // An empty project is not a finished one.
    expect(ids(list(rows))).toEqual(["empty"]);
    expect(ids(list({ bits: [bit("t", "P", at(22))], chunks: [step("done", "t", at(20), { status: "complete" }), step("late", "t", at(20)), step("early", "t", at(15))] }))).toEqual(["t", "late"]);
  });

  it("asks nothing for a later deadline, though something is later still", () => {
    expect(list({ bits: [bit("t", "P", at(30))] }, at(28))).toEqual([]);
    expect(list({ bits: [bit("t", "P", at(30))] }, at(28), NONE)).toHaveLength(1);
  });

  it("lists a task's later steps alone for its own deadline", () => {
    const rows = { nodes: [node("P", null, null)], bits: [bit("t", "P", at(27)), bit("u", "P", at(27))], chunks: [step("a", "t", at(20)), step("b", "t", at(12)), step("c", "u", at(20))] };
    expect(listPull({ table: "bits", id: "t" }, { before: at(27), due: at(16), rows }).map(({ id, depth }) => [id, depth])).toEqual([["a", 0]]);
  });

  describe("the new date", () => {
    const to = (from: Date_, due: Date_) => list({ bits: [bit("t", "P", from)] }, due)[0]?.to;
    it("keeps the row's time, or stays all day", () => {
      expect(to(at(22, 15), at(16))).toEqual(at(16, 15));
      expect(to(at(22), at(16))).toEqual(at(16));
      expect(to(at(22, 9), at(16, 14))).toEqual(at(16, 9));
    });
    it("takes the deadline's time when its own is later, and all day counts as later", () => {
      expect(to(at(22, 15), at(16, 14))).toEqual(at(16, 14));
      expect(to(at(22), at(16, 14))).toEqual(at(16, 14));
      expect(to(at(16, 15), at(16, 14))).toEqual(at(16, 14));
      expect(to(at(16, 13), at(16, 14))).toBeUndefined();
    });
    it("is held to the deadline right above it, not to the item's", () => {
      const rows = { nodes: [node("sub", "P", at(20, 10))], bits: [bit("t", "sub", at(20, 15)), bit("early", "sub", at(20, 9))], chunks: [step("s", "t", at(20, 18))] };
      expect(list(rows).map(({ id, to }) => [id, to])).toEqual([["sub", at(16, 10)], ["t", at(16, 10)], ["s", at(16, 10)], ["early", at(16, 9)]]);
    });
  });

  // The rule again, written apart: each row is judged from itself upwards.
  it("finds what a second, separately written rule finds, on made-up trees", () => {
    let seed = 7;
    const pick = (n: number) => (seed = (seed * 48271) % 2147483647) % n;
    const someDate = () => [null, null, at(10 + pick(20)), at(10 + pick(20), pick(24)), at(16, pick(24)), at(16)][pick(6)];
    let listed = 0;
    for (let round = 0; round < 300; round += 1) {
      const nodes = [node("P", null, at(27))];
      const bits: Bit[] = [];
      const chunks: Chunk[] = [];
      for (let i = 0; i < 6; i += 1) nodes.push(node(`n${i}`, nodes[pick(nodes.length)].id, someDate()));
      for (let i = 0; i < 9; i += 1) bits.push(bit(`b${i}`, nodes[pick(nodes.length)].id, someDate(), { status: pick(3) === 0 ? "complete" : "active" }));
      for (let i = 0; i < 9; i += 1) chunks.push(step(`c${i}`, `b${pick(9)}`, someDate(), { status: pick(4) === 0 ? "complete" : "incomplete" }));
      const due = [at(16), at(16, 14), at(20)][pick(3)];
      const end = (d: { deadline: number | null; deadlineAllDay: boolean }) => (d.deadline === null ? -1 : d.deadlineAllDay ? new Date(d.deadline).setHours(23, 59, 59, 999) : d.deadline);
      const complete = getNodeCompletions(nodes, bits);
      const qualifies = (d: { deadline: number | null; deadlineAllDay: boolean }, isDone: boolean) => !isDone && end(d) > end(due);
      const nodeIn = (id: string): boolean => {
        if (id === "P") return true;
        const n = nodes.find((x) => x.id === id)!;
        return qualifies(n, complete.get(id) === "complete") && nodeIn(n.parentId!);
      };
      const bitIn = (id: string) => { const b = bits.find((x) => x.id === id)!; return qualifies(b, b.status === "complete") && nodeIn(b.parentId); };
      const expected = [
        ...nodes.filter((n) => n.id !== "P" && nodeIn(n.id)), ...bits.filter((b) => bitIn(b.id)),
        ...chunks.filter((c) => qualifies({ deadline: c.time, deadlineAllDay: c.timeAllDay }, c.status === "complete") && bitIn(c.parentId)),
      ];
      const found = listPull(ITEM, { before: at(27), due, rows: { nodes, bits, chunks } });
      expect(ids(found).sort()).toEqual(ids(expected).sort());
      for (const row of found) {
        const above = found.find(({ id }) => id === row.above)?.to ?? due;
        expect(end(row.to)).toBeLessThanOrEqual(end(above));
        expect(end(row.to)).toBeLessThan(end(row.from));
      }
      listed += found.length;
    }
    expect(listed).toBeGreaterThan(300);
  });
});

describe("the answer", () => {
  const rows = (): LiveRows => ({
    nodes: [node("P", null, at(27)), node("sub", "P", at(23))],
    bits: [bit("t", "P", at(22, 15)), bit("in", "sub", at(21))],
    chunks: [step("s", "t", at(20))],
  });
  const change = (all: LiveRows, id: string, over: object): LiveRows => {
    const patch = <Row extends { id: string }>(some: readonly Row[]) => some.map((row) => (row.id === id ? { ...row, ...over } : row));
    return { nodes: patch(all.nodes), bits: patch(all.bits), chunks: patch(all.chunks) };
  };
  const sentIds = (pull: ReturnType<typeof pullOf>) => pull && [...ids(pull.nodes ?? []), ...ids(pull.bits ?? []), ...ids(pull.chunks ?? [])];

  it("sends every row with its new date", () => {
    const all = rows();
    expect(pullOf(listPull(ITEM, { before: at(27), due: at(16), rows: all }), all)).toEqual({
      nodes: [{ id: "sub", ...at(16) }], bits: [{ id: "t", ...at(16, 15) }, { id: "in", ...at(16) }], // All day would be later than its task at 15:00.
      chunks: [{ id: "s", time: at(16, 15).deadline, timeAllDay: false }],
    });
  });

  it("pulls nothing inside a row that stays", () => {
    const all = rows();
    const shown = listPull(ITEM, { before: at(27), due: at(16), rows: all });
    expect(ids(shown.filter((row) => isPulled(row, shown, new Set(["t"]))))).toEqual(["sub", "in"]);
  });

  it.each([
    ["given another date", "t", at(25), ["sub", "in"]],
    ["left without a date", "t", NONE, ["sub", "in"]],
    ["moved elsewhere", "sub", { parentId: "Q" }, ["t", "s"]],
    ["finished", "t", { status: "complete" }, ["sub", "in"]],
    ["a step finished", "s", { status: "complete" }, ["sub", "t", "in"]],
    ["finished by its last task", "in", { status: "complete" }, ["t", "s"]],
    ["moved a cell and renamed", "t", { x: 3, y: 5, title: "new" }, ["sub", "t", "in", "s"]],
  ])("leaves a row %s in another tab as it is, with what is inside it", (_name, id, over, expected) => {
    const all = rows();
    const shown = listPull(ITEM, { before: at(27), due: at(16), rows: all });
    expect(sentIds(pullOf(shown, change(all, id, over)))).toEqual(expected);
  });

  it("pulls nothing two levels inside a row that stays", () => {
    const all = { ...rows(), chunks: [step("deep", "in", at(20))] };
    const shown = listPull(ITEM, { before: at(27), due: at(16), rows: all });
    expect(ids(shown.filter((row) => isPulled(row, shown, new Set(["sub"]))))).toEqual(["t"]);
  });

  it("names steps alone for a task's own deadline, which is all that its save takes", () => {
    const all = rows();
    const pull = pullOf(listPull({ table: "bits", id: "t" }, { before: at(27), due: at(16), rows: all }), all);
    expect(pull).toEqual({ chunks: [{ id: "s", time: at(16).deadline, timeAllDay: true }] });
  });

  it("is null when nothing goes along", () => {
    const all = rows();
    const shown = listPull(ITEM, { before: at(27), due: at(16), rows: all });
    expect(pullOf(shown, { nodes: [], bits: [], chunks: [] })).toBeNull();
    expect(pullOf([], all)).toBeNull();
  });
});
