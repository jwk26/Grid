import { describe, expect, it } from "vitest";
import { allDay, bit, chunk, june, madeUpAccount, node, timed } from "./calendar-rows.fixture";
import { calendarRows, countPast, dueItems, leftList, projectsOf, searchRows, tasksOf } from "./calendar-list";
import type { Bit, Chunk, Node } from "@/types";

const NOW = june(10, 12);
const ids = (items: readonly { id: string }[]) => items.map(({ id }) => id);
const listOf = (nodes: Node[], bits: Bit[], chunks: Chunk[] = [], now = NOW) => {
  const rows = calendarRows({ nodes, bits, chunks });
  const due = dueItems(rows);
  return leftList(rows, due, countPast(due, now));
};

describe("what the Calendar holds", () => {
  it("leaves out the built-in Nodes, the ideas and their steps", () => {
    const rows = calendarRows({
      nodes: [node("inbox", { systemRole: "inbox", ...allDay(9) }), node("archive", { systemRole: "archive_view", ...allDay(9) }), node("site")],
      bits: [bit("idea", "inbox", allDay(10)), bit("task", "site")],
      chunks: [chunk("of-idea", "idea", { time: june(10) }), chunk("of-task", "task")],
    });
    expect([ids(rows.nodes), ids(rows.bits), ids(rows.chunks)]).toEqual([["site"], ["task"], ["of-task"]]);
  });

  it("leaves out what is in Trash or archived, with everything under it", () => {
    const rows = calendarRows({
      nodes: [node("a", { deletedAt: 1 }), node("a1", { parentId: "a" }), node("b", { archivedAt: 1 }), node("c")],
      bits: [bit("t1", "a1"), bit("t2", "b"), bit("t3", "c", { deletedAt: 1 }), bit("t4", "c", { archivedAt: 1 }), bit("t5", "c")],
      chunks: [chunk("s1", "t1"), chunk("s3", "t3"), chunk("s5", "t5")],
    });
    expect([ids(rows.nodes), ids(rows.bits), ids(rows.chunks)]).toEqual([["c"], ["t5"], ["s5"]]);
  });

  it("holds nothing under a project that the view has taken out already", () => {
    const rows = calendarRows({ nodes: [node("inner", { parentId: "gone" })], bits: [bit("t", "inner"), bit("u", "gone")], chunks: [] });
    expect([rows.nodes, rows.bits]).toEqual([[], []]);
  });

  it("ends when two projects are each inside the other, and keeps the rest", () => {
    const rows = calendarRows({
      nodes: [node("x", { parentId: "y" }), node("y", { parentId: "x" }), node("self", { parentId: "self" }), node("home")],
      bits: [bit("t", "x"), bit("u", "home")],
      chunks: [],
    });
    expect([ids(rows.nodes), ids(rows.bits)]).toEqual([["home"], ["u"]]);
  });
});

describe("the order of the list", () => {
  const places = [
    node("second", { x: 1, y: 0 }),
    node("first", { x: 0, y: 0 }),
    node("below", { x: 0, y: 1 }),
    node("inside", { parentId: "first", level: 1, x: 5, y: 5 }),
    node("deep", { parentId: "inside", level: 2 }),
  ];

  it("reads the projects by row, then column, each with its own after it", () => {
    const rows = calendarRows({ nodes: places, bits: [], chunks: [] });
    expect(ids(rows.nodes)).toEqual(["first", "inside", "deep", "second", "below"]);
    expect(ids(projectsOf(rows, null))).toEqual(["first", "second", "below"]);
    expect(ids(projectsOf(rows, "first"))).toEqual(["inside"]);
  });

  it("puts the task due first first, whatever its priority", () => {
    expect(ids(listOf(places, [bit("high", "first", { ...allDay(20), priority: "high" }), bit("low", "first", { ...allDay(11), priority: "low" })]).tasks)).toEqual(["low", "high"]);
  });

  it("counts an all-day deadline as the end of its day, and equal ones by priority", () => {
    const tasks = [
      bit("day-none", "first", allDay(12)),
      bit("day-high", "first", { ...allDay(12), priority: "high" }),
      bit("day-low", "first", { ...allDay(12), priority: "low" }),
      bit("day-mid", "first", { ...allDay(12), priority: "mid" }),
      bit("at-11pm", "first", timed(12, 23)),
      bit("next", "first", timed(13, 0)),
    ];
    expect(ids(listOf(places, tasks).tasks)).toEqual(["at-11pm", "day-high", "day-mid", "day-low", "day-none", "next"]);
  });

  it("puts those without a deadline last, by project and cell and not by priority", () => {
    const tasks = [
      bit("below", "below", { priority: "high" }),
      bit("second", "second", { priority: "high" }),
      bit("deep", "deep"),
      bit("first-row-2", "first", { x: 0, y: 2, priority: "high" }),
      bit("first-col-3", "first", { x: 3, y: 1 }),
      bit("first-col-1", "first", { x: 1, y: 1 }),
      bit("dated", "below", allDay(30)),
    ];
    expect(ids(listOf(places, tasks).tasks)).toEqual(["dated", "first-col-1", "first-col-3", "first-row-2", "deep", "second", "below"]);
  });

  it("gives a project's own tasks in the same order, the past ones among them and the finished last", () => {
    const rows = calendarRows({
      nodes: places,
      bits: [bit("done", "first", { ...allDay(1), status: "complete" }), bit("free", "first"), bit("past", "first", allDay(9)), bit("next", "first", allDay(11)), bit("other", "inside")],
      chunks: [],
    });
    expect(ids(tasksOf(rows, "first"))).toEqual(["past", "next", "free", "done"]);
  });
});

describe("the groups of the list", () => {
  it("keeps what is past apart: projects and tasks, the earliest first, equal ones projects first", () => {
    const list = listOf(
      [node("p", timed(9, 9)), node("q", allDay(8)), node("later", allDay(10))],
      [bit("same", "p", timed(9, 9)), bit("today-past", "p", timed(10, 11)), bit("today-all-day", "p", allDay(10)), bit("today-later", "p", timed(10, 13)), bit("free", "p")],
    );
    expect(ids(list.past)).toEqual(["q", "p", "same", "today-past"]);
    expect(ids(list.tasks)).toEqual(["today-later", "today-all-day", "free"]);
  });

  it("is not past at its very moment, and is right after it", () => {
    const at = (now: number) => ids(listOf([node("p")], [bit("t", "p", timed(10, 12)), bit("d", "p", allDay(10))], [], now).past);
    expect(at(june(10, 12))).toEqual([]);
    expect(at(june(10, 12) + 1)).toEqual(["t"]);
    expect(at(june(11) - 1)).toEqual(["t"]);
    expect(at(june(11))).toEqual(["t", "d"]);
  });

  it("does not count a finished task, or a project with everything done, as past", () => {
    const list = listOf(
      [node("done", allDay(1)), node("open", allDay(1)), node("empty", allDay(1))],
      [bit("a", "done", { status: "complete", ...allDay(2) }), bit("b", "open", { status: "complete" }), bit("c", "open")],
    );
    expect(ids(list.past)).toEqual(["empty", "open"]);
    expect(ids(list.finished)).toEqual(["a", "b"]);
  });

  it("looks through a finished project inside another", () => {
    const nodes = [node("outer", allDay(1)), node("inner", { parentId: "outer", level: 1, ...allDay(2) }), node("deep", { parentId: "inner", level: 2 })];
    const past = (status: Bit["status"]) => ids(listOf(nodes, [bit("t", "deep", { status })]).past);
    expect([past("complete"), past("active")]).toEqual([[], ["outer", "inner"]]);
  });

  it("gives each task its open steps by their order, a finished task too", () => {
    const list = listOf(
      [node("p")],
      [bit("t", "p"), bit("f", "p", { status: "complete" })],
      [chunk("a-later", "t", { order: 2 }), chunk("sooner", "t", { order: 1 }), chunk("ok", "t", { order: 0, status: "complete" }), chunk("left", "f")],
    );
    expect([...list.steps].map(([id, steps]) => [id, ids(steps)])).toEqual([["t", ["sooner", "a-later"]], ["f", ["left"]]]);
  });
});

describe("the search", () => {
  const rows = calendarRows({
    nodes: [node("p", { title: "팀 워크숍" }), node("inbox", { systemRole: "inbox" })],
    bits: [
      bit("done", "p", { title: "워크숍 장소", status: "complete", ...allDay(1) }),
      bit("free", "p", { title: "장보기" }),
      bit("dated", "p", { title: "워크 숍 안내", ...allDay(12) }),
      bit("idea", "inbox", { title: "워크숍 생각" }),
      bit("twin-a", "p", { title: "Same", x: 1, y: 3 }),
      bit("twin-b", "p", { title: "Same", x: 0, y: 3 }),
    ],
    chunks: [
      chunk("step", "free", { title: "워크숍 간식", status: "complete" }),
      chunk("other", "free", { title: "우유" }),
      chunk("of-idea", "idea", { title: "워크숍" }),
    ],
  });
  const found = (query: string) => {
    const result = searchRows(rows, query);
    return result && { nodes: ids(result.nodes), bits: ids(result.bits), steps: [...result.steps].map(([id, steps]) => [id, ids(steps)]) };
  };

  it("finds projects, tasks and steps with spaces aside, finished ones too, no idea, in the list's order", () => {
    expect(found("팀워크숍")).toEqual({ nodes: ["p"], bits: [], steps: [] });
    expect(found("워크숍")).toEqual({ nodes: ["p"], bits: ["dated", "free", "done"], steps: [["free", ["step"]]] });
  });
  it("finds both of one title, and a case aside", () => expect(found("sAME")?.bits).toEqual(["twin-b", "twin-a"]));
  it("is no search with nothing but spaces", () => expect([found(""), found("  ")]).toEqual([null, null]));
  it("finds nothing", () => expect(found("없음")).toEqual({ nodes: [], bits: [], steps: [] }));
});

// The rule once more, straight from SCHEMA's sentences and without the code above: who comes before whom, two by two.
describe("the order against a second rule, on made-up accounts", () => {
  const met = { equalMoment: 0, pastProject: 0, doneProject: 0, undatedElsewhere: 0, undatedSameNode: 0, loop: 0, missing: 0, past: 0 };
  const momentOf = (b: { deadline: number | null; deadlineAllDay: boolean }) =>
    b.deadline === null ? null : b.deadlineAllDay ? new Date(b.deadline).setHours(23, 59, 59, 999) : b.deadline;

  it("agrees on 1,000 accounts", () => {
    for (let seed = 1; seed <= 1000; seed += 1) {
      const account = madeUpAccount(seed);
      const all = new Map(account.nodes.map((n) => [n.id, n]));
      /** The cells from Home down, or null for what the Calendar does not hold. */
      const wayTo = (id: string | null, seen: string[] = []): string[] | null => {
        if (id === null) return [];
        const at = all.get(id);
        if (at === undefined) met.missing += 1;
        if (seen.includes(id)) met.loop += 1;
        if (!at || seen.includes(id) || at.systemRole !== null || at.deletedAt !== null || at.archivedAt !== null) return null;
        const above = wayTo(at.parentId, [...seen, id]);
        return above && [...above, `${at.y}.${at.x}.${at.id}`];
      };
      const before = (a: Bit, b: Bit): boolean => {
        const [ma, mb] = [momentOf(a), momentOf(b)];
        if (ma !== null && mb === null) return true;
        if (ma === null && mb !== null) return false;
        if (ma !== mb) return ma! < mb!;
        const rank = (x: Bit) => ["high", "mid", "low", null].indexOf(x.priority);
        if (ma !== null) met.equalMoment += 1;
        if (ma !== null && rank(a) !== rank(b)) return rank(a) < rank(b);
        const [wa, wb] = [wayTo(a.parentId)!.join("/"), wayTo(b.parentId)!.join("/")];
        if (ma === null) met[wa === wb ? "undatedSameNode" : "undatedElsewhere"] += 1;
        // "/" sorts before every letter and digit of a cell but ".", so a project's own come before those of its parts.
        if (wa !== wb) {
          const [pa, pb] = [wa.split("/"), wb.split("/")];
          const at = pa.findIndex((part, index) => part !== pb[index]);
          return at === -1 || (pb[at] !== undefined && pa[at] < pb[at]);
        }
        return `${a.y}.${a.x}.${a.id}` < `${b.y}.${b.x}.${b.id}`;
      };
      const held = account.bits.filter((b) => b.deletedAt === null && b.archivedAt === null && wayTo(b.parentId) !== null);
      const inOrder = (bits: Bit[]) => bits.toSorted((a, b) => (a === b ? 0 : before(a, b) ? -1 : 1));
      const open = held.filter((b) => b.status === "active");
      const isPast = (b: Bit) => momentOf(b) !== null && momentOf(b)! < NOW;
      const list = listOf(account.nodes, account.bits, account.chunks);
      // A project counts as done by SCHEMA's rule: something counted in it, and all of it complete. Empty ones do not count.
      const heldNodes = account.nodes.filter((n) => wayTo(n.id) !== null);
      const state = (id: string): "empty" | "open" | "done" => {
        const parts = [...held.filter((b) => b.parentId === id).map((b) => (b.status === "complete" ? "done" : "open")), ...heldNodes.filter((n) => n.parentId === id).map((n) => state(n.id))].filter((part) => part !== "empty");
        return parts.length === 0 ? "empty" : parts.every((part) => part === "done") ? "done" : "open";
      };
      const late = heldNodes.filter((n) => momentOf(n) !== null && momentOf(n)! < NOW);
      const expected = late.filter((n) => state(n.id) !== "done").toSorted((a, b) => momentOf(a)! - momentOf(b)! || (wayTo(a.id)!.join("/") + "/" < wayTo(b.id)!.join("/") + "/" ? -1 : 1));
      met.pastProject += expected.length;
      met.doneProject += late.length - expected.length;
      met.past += open.filter(isPast).length;
      expect(ids(list.past.filter((item) => "color" in item)), `past projects, ${seed}`).toEqual(ids(expected));
      expect(ids(list.past.filter((item) => "priority" in item)), `past, ${seed}`).toEqual(ids(inOrder(open.filter(isPast))));
      expect(ids(list.tasks), `tasks, ${seed}`).toEqual(ids(inOrder(open.filter((b) => !isPast(b)))));
      expect(ids(list.finished), `finished, ${seed}`).toEqual(ids(inOrder(held.filter((b) => b.status === "complete"))));
    }
    for (const [what, times] of Object.entries(met)) expect(times, what).toBeGreaterThan(100);
  });
});
