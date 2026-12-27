import { afterEach, describe, expect, it, vi } from "vitest";
import { baseEntities } from "@/lib/db/boundary-cases";
import type { DataStore } from "@/lib/db/datastore";
import { bitToRow, chunkToRow, nodeToRow } from "@/lib/db/row-mapping";
import type { Bit, Chunk, Node } from "@/lib/db/schema";
import { SnapshotStore, type Envelope } from "@/lib/db/snapshot-store";
import type { GriddoSupabaseClient } from "@/lib/db/supabase-client";
import { createSupabaseStore } from "@/lib/db/supabase-store";
import { WriteOfflineError, WriteOutcomeUnknownError, WriteRejectedError } from "@/lib/db/write-errors";
import { isReportedFailure, type WriteFailure } from "@/lib/db/write-failure";
import { isDeadlineAfter } from "@/lib/utils/deadline";

// Task 307: the deadlines inside, pulled in the same save (SCHEMA Hook 2, scenario 2). The fake
// server pulls what the request really names, so a store that does not send the list fails here.
// Its commit and its answer are separate steps: a refetch or another tab can come between them.

const USER = "00000000-0000-4000-8000-0000000000aa";
const uuid = (n: number) => `00000000-0000-4000-8000-${String(n).padStart(12, "0")}`;
const [ITEM, SUB, TASK, STEP, OTHER] = [1, 2, 3, 4, 5].map(uuid);
const day = (n: number) => new Date(2027, 0, n).getTime();

type Table = "nodes" | "bits" | "chunks";
type ServerRow = Record<string, unknown> & { id: string };
type Args = { p_id: string; p_changes?: Record<string, unknown>; p_pull?: Partial<Record<Table, ServerRow[]>> };
type RpcResult = { data: unknown; error: { message: string } | null; status: number };
type Request = { name: string; args: Args; commit: () => Envelope; answer: () => void; lose: () => void };
const TABLE: Record<string, Table> = { update_node: "nodes", update_bit: "bits", update_chunk: "chunks", soft_delete_bit: "bits" };

async function setup(options: { requestTimeoutMs?: number; offline?: () => boolean } = {}) {
  const rows: Record<Table, Map<string, ServerRow>> = { nodes: new Map(), bits: new Map(), chunks: new Map() };
  const node = (id: string, title: string, parentId: string | null, deadline: number) =>
    rows.nodes.set(id, nodeToRow({ ...baseEntities.node, id, title, parentId, level: parentId ? 1 : 0, deadline, deadlineAllDay: true, version: 1 } as Node, USER) as never);
  node(ITEM, "Item", null, day(27));
  node(SUB, "Sub", ITEM, day(23));
  rows.bits.set(TASK, bitToRow({ ...baseEntities.bit, id: TASK, title: "Task", parentId: ITEM, deadline: day(22), deadlineAllDay: true, status: "active", version: 1 } as Bit, USER) as never);
  rows.chunks.set(STEP, chunkToRow({ ...baseEntities.chunk, id: STEP, title: "Step", parentId: TASK, time: day(20), timeAllDay: true, status: "incomplete" } as Chunk, USER) as never);

  const put = (table: Table, row: ServerRow, values: Record<string, unknown>) => {
    const next = { ...row, ...values, ...(table === "chunks" ? {} : { version: (row.version as number) + 1 }) };
    rows[table].set(row.id, next);
    return next;
  };
  const commit = (name: string, args: Args): Envelope => {
    const own = TABLE[name];
    const row = rows[own].get(args.p_id);
    if (!row) return { status: "rejected", result: null, changes: {}, rejection: { code: "not_found" } };
    const changed: Record<Table, ServerRow[]> = { nodes: [], bits: [], chunks: [] };
    const item: ServerRow = put(own, row, name === "soft_delete_bit" ? { deleted_at: 9 } : args.p_changes!);
    changed[own].push(item);
    for (const table of ["nodes", "bits", "chunks"] as const) {
      for (const { id, ...values } of args.p_pull?.[table] ?? []) {
        const there = rows[table].get(id);
        if (!there) continue;
        const at = table === "chunks" ? "time" : "deadline";
        const late = there[at] !== null && there.deleted_at == null &&
          isDeadlineAfter(there[at] as number, there[`${at}_all_day`] as boolean, item.deadline as number, item.deadline_all_day as boolean);
        changed[table].push(late ? put(table, there, values) : there);
      }
    }
    return {
      status: "applied", result: null,
      changes: Object.fromEntries(Object.entries(changed).map(([table, upserted]) => [table, { upserted, deleted: [] }])) as Envelope["changes"],
    };
  };
  const refusal = { current: null as Envelope | null };
  const requests: Request[] = [];
  const rpc = vi.fn((name: string, args: Args) => new Promise<RpcResult>((resolve) => {
    let done: Envelope | null = null;
    const once = () => (done ??= refusal.current ?? commit(name, args));
    requests.push({
      name, args, commit: once,
      answer: () => resolve({ data: once(), error: null, status: 200 }),
      lose: () => resolve({ data: null, error: { message: "network" }, status: 0 }),
    });
  }));
  const fetchSnapshot = vi.fn(async () => ({
    nodes: [...rows.nodes.values()], bits: [...rows.bits.values()], chunks: [...rows.chunks.values()], scratch_breakdowns: [], staged_candidates: [],
  }));
  const snapshot = new SnapshotStore({ fetchSnapshot, requestTimeoutMs: options.requestTimeoutMs ?? 1_000 });
  const reportFailure = vi.fn<(failure: WriteFailure) => void>();
  const reportOffline = vi.fn();
  const store = createSupabaseStore(snapshot, () => ({ rpc }) as unknown as GriddoSupabaseClient, { reportFailure, reportOffline, isOffline: options.offline });
  await snapshot.load();
  const elsewhere = (table: Table, id: string, values: Record<string, unknown>) => put(table, rows[table].get(id)!, values);
  const shown = () => {
    const { nodes, bits, chunks } = snapshot.getState().view;
    return { item: nodes.get(ITEM)?.deadline, sub: nodes.get(SUB)?.deadline, task: bits.get(TASK)?.deadline, step: chunks.get(STEP)?.time };
  };
  return { rows, requests, rpc, store, snapshot, fetchSnapshot, reportFailure, reportOffline, elsewhere, shown, refusal };
}
type Setup = Awaited<ReturnType<typeof setup>>;

const flush = () => new Promise((resolve) => setTimeout(resolve, 0));
const settle = (run: Promise<unknown>) => run.then(() => null, (error: unknown) => error);

const TO16 = { deadline: day(16), deadlineAllDay: true };
const PULL = {
  nodes: [{ id: SUB, deadline: day(16), deadlineAllDay: true }],
  bits: [{ id: TASK, deadline: day(16), deadlineAllDay: true }],
  chunks: [{ id: STEP, time: day(15), timeAllDay: false }],
};
const pullAll = (store: DataStore, options = {}) => store.updateNode(ITEM, TO16, { pull: PULL, ...options });
const BEFORE = { item: day(27), sub: day(23), task: day(22), step: day(20) };
const AFTER = { item: day(16), sub: day(16), task: day(16), step: day(15) };

afterEach(() => vi.useRealTimers());

describe("the request", () => {
  it("names what is pulled, in the server's words, beside the item's own change", async () => {
    const s = await setup();
    void pullAll(s.store);
    void s.store.updateBit(TASK, TO16, { pull: { chunks: PULL.chunks } });
    s.requests[0].answer();
    await flush();
    expect(s.requests.map(({ name, args }) => ({ name, args }))).toEqual([
      { name: "update_node", args: {
        p_id: ITEM, p_changes: { deadline: day(16), deadline_all_day: true },
        p_pull: {
          nodes: [{ id: SUB, deadline: day(16), deadline_all_day: true }],
          bits: [{ id: TASK, deadline: day(16), deadline_all_day: true }],
          chunks: [{ id: STEP, time: day(15), time_all_day: false }],
        },
      } },
      { name: "update_bit", args: {
        p_id: TASK, p_changes: { deadline: day(16), deadline_all_day: true }, p_extend_parent: false,
        p_pull: { chunks: [{ id: STEP, time: day(15), time_all_day: false }] },
      } },
    ]);
  });

  it.each([["no list", undefined], ["an empty one", {}], ["empty kinds", { chunks: [] }]])("with %s has no p_pull, as before", async (_name, pull) => {
    const s = await setup();
    void s.store.updateNode(ITEM, TO16, { pull });
    void s.store.updateBit(TASK, TO16, { pull });
    expect(s.requests.map(({ args }) => args)).toEqual([
      { p_id: ITEM, p_changes: { deadline: day(16), deadline_all_day: true } },
      { p_id: TASK, p_changes: { deadline: day(16), deadline_all_day: true }, p_extend_parent: false },
    ]);
  });

  it("leaves an empty kind out beside one that is not", async () => {
    const s = await setup();
    void s.store.updateNode(ITEM, TO16, { pull: { nodes: [], bits: PULL.bits }, parentDeadline: "extend" });
    expect(Object.keys(s.requests[0].args.p_pull!)).toEqual(["bits"]);
    expect(s.requests[0].args).toMatchObject({ p_extend_parent: true });
  });

  const chunk = PULL.chunks[0];
  it.each<[string, unknown]>([
    ["another kind", { steps: [] }], ["an id that is no uuid", { chunks: [{ ...chunk, id: "x" }] }], ["no date", { chunks: [{ ...chunk, time: null }] }],
    ["a broken date", { chunks: [{ ...chunk, time: 1.5 }] }], ["no all-day flag", { chunks: [{ id: STEP, time: day(15) }] }],
    ["another key", { chunks: [{ ...chunk, title: "x" }] }], ["one id twice", { chunks: [chunk, { ...chunk, time: day(14) }] }],
  ])("a malformed list (%s) is stopped before anything shows or is sent", async (_name, pull) => {
    const s = await setup();
    expect(await settle(s.store.updateNode(ITEM, TO16, { pull: pull as never }))).toMatchObject({ name: "ZodError" });
    expect(await settle(s.store.updateBit(TASK, TO16, { pull: pull as never }))).toMatchObject({ name: "ZodError" });
    expect(s.shown()).toEqual(BEFORE);
    expect(s.rpc).not.toHaveBeenCalled();
    expect(s.reportFailure).not.toHaveBeenCalled();
  });

  it("a task takes steps only", async () => {
    const s = await setup();
    expect(await settle(s.store.updateBit(TASK, TO16, { pull: { bits: [] } as never }))).toMatchObject({ name: "ZodError" });
    expect(s.rpc).not.toHaveBeenCalled();
  });
});

describe("what shows", () => {
  it("everything at once, in one pending write, and the answer's rows in its place", async () => {
    const s = await setup();
    const run = pullAll(s.store);
    expect(s.shown()).toEqual(AFTER);
    expect(s.snapshot.getState().pending).toHaveLength(1);
    s.requests[0].answer();
    await run;
    expect(s.shown()).toEqual(AFTER);
    expect(s.snapshot.getBase().bits.get(TASK)?.version).toBe(2);
    expect(s.rpc).toHaveBeenCalledTimes(1);
  });

  it("a task's steps with the task", async () => {
    const s = await setup();
    const run = s.store.updateBit(TASK, TO16, { pull: { chunks: PULL.chunks } });
    expect(s.shown()).toMatchObject({ item: day(27), task: day(16), step: day(15) });
    s.requests[0].answer();
    await run;
    expect(s.shown()).toMatchObject({ item: day(27), task: day(16), step: day(15) });
  });

  it("an entry that the server left comes back as the other tab made it", async () => {
    const s = await setup();
    const run = pullAll(s.store);
    s.elsewhere("bits", TASK, { deadline: day(10), title: "Elsewhere" });
    s.requests[0].answer();
    await run;
    expect(s.shown()).toEqual({ ...AFTER, task: day(10) });
    expect(s.snapshot.getState().view.bits.get(TASK)?.title).toBe("Elsewhere");
  });

  it.each([
    ["a refusal", (s: Setup) => {
      s.refusal.current = { status: "rejected", result: null, changes: {}, rejection: { code: "invalid_input" } };
      s.requests[0].answer();
    }, WriteRejectedError],
    ["a lost request", (s: Setup) => s.requests[0].lose(), WriteOutcomeUnknownError],
  ] as const)("%s rolls everything back together and is told once, by the item's name", async (_name, end, kind) => {
    const s = await setup();
    const seen: unknown[] = [];
    const run = settle(pullAll(s.store));
    s.snapshot.subscribe(() => seen.push(s.shown()));
    end(s);
    const error = await run;
    expect(error).toBeInstanceOf(kind);
    // Never a half state on the way.
    for (const state of seen) expect([BEFORE, AFTER]).toContainEqual(state);
    expect(s.shown()).toEqual(BEFORE);
    expect(s.reportFailure.mock.calls).toEqual([[{ kind: "deadline", title: "Item" }]]);
    expect(isReportedFailure(error)).toBe(true);
  });

  it("a refetch that arrives while the write waits keeps it shown, before and after the commit", async () => {
    const s = await setup();
    const run = pullAll(s.store);
    s.elsewhere("bits", TASK, { title: "Elsewhere" });
    await s.snapshot.refetch();
    expect(s.shown()).toEqual(AFTER);
    expect(s.snapshot.getState().view.bits.get(TASK)?.title).toBe("Elsewhere");
    s.requests[0].commit();
    await s.snapshot.refetch();
    expect(s.shown()).toEqual(AFTER);
    s.requests[0].answer();
    await run;
    expect(s.shown()).toEqual(AFTER);
  });
});

describe("the order of writes", () => {
  it.each([
    ["the item", (s: Setup) => s.store.updateNode(ITEM, { title: "x" })],
    ["a pulled project", (s: Setup) => s.store.updateNode(SUB, { title: "x" })],
    ["a pulled task", (s: Setup) => s.store.updateBit(TASK, { title: "x" })],
    ["a pulled step", (s: Setup) => s.store.updateChunk(STEP, { title: "x" })],
  ])("waits for an earlier write to %s, and a later one waits for it", async (_name, write) => {
    const s = await setup();
    const earlier = write(s);
    const pull = pullAll(s.store);
    const later = write(s);
    await flush();
    expect(s.requests).toHaveLength(1);
    s.requests[0].answer();
    await earlier;
    await flush();
    expect(s.requests.map((r) => Boolean(r.args.p_pull))).toEqual([false, true]);
    expect(s.shown()).toEqual(AFTER);
    s.requests[1].answer();
    await pull;
    await flush();
    expect(s.requests).toHaveLength(3);
    s.requests[2].answer();
    await later;
    expect(s.shown()).toEqual(AFTER);
  });

  const EXTEND = { extendParent: true } as const;
  const due = { deadline: day(28), deadlineAllDay: true };
  it.each([
    ["a task's date", (s: Setup) => s.store.updateBit(TASK, due, EXTEND), true],
    ["a project's date", (s: Setup) => s.store.updateNode(SUB, due, { parentDeadline: "extend" }), true],
    ["a new task", (s: Setup) => s.store.createBit({ ...baseEntities.bit, title: "New", parentId: ITEM, ...due } as never, { id: OTHER, ...EXTEND }), true],
    ["a new project", (s: Setup) => s.store.createNode({ ...baseEntities.node, title: "New", parentId: ITEM, ...due } as never, { id: OTHER, ...EXTEND }), true],
    ["a task moved out of it", (s: Setup) => s.store.updateBit(TASK, { ...due, parentId: SUB }, EXTEND), false],
    ["a project's date that would rather be refused", (s: Setup) => s.store.updateNode(SUB, due, { parentDeadline: "refuse" }), false],
    ["a date that extends nothing", (s: Setup) => s.store.updateBit(TASK, due), false],
  ])("a save that extends its project waits for an earlier write to that project: %s", async (_name, save, isWaiting) => {
    const s = await setup();
    void settle(s.store.updateNode(ITEM, { title: "x" }));
    void settle(save(s));
    await flush();
    expect(s.requests).toHaveLength(isWaiting ? 1 : 2);
    s.requests[0].answer();
    await flush();
    expect(s.requests).toHaveLength(2);
  });

  it("a move that extends waits for the new project", async () => {
    const s = await setup();
    s.rows.nodes.set(OTHER, { ...s.rows.nodes.get(SUB)!, id: OTHER, title: "Other" });
    await s.snapshot.refetch();
    void settle(s.store.updateNode(SUB, { title: "x" }));
    void settle(s.store.updateBit(TASK, { ...due, parentId: SUB }, EXTEND));
    void settle(s.store.updateNode(OTHER, { ...due, parentId: SUB }, { parentDeadline: "extend" }));
    await flush();
    expect(s.requests).toHaveLength(1);
  });

  it("a save that extends and pulls waits for its project and for what it names", async () => {
    for (const earlier of [(s: Setup) => s.store.updateNode(ITEM, { title: "x" }), (s: Setup) => s.store.updateChunk(STEP, { title: "x" })]) {
      const s = await setup();
      void settle(earlier(s));
      void settle(s.store.updateBit(TASK, TO16, { ...EXTEND, pull: { chunks: PULL.chunks } }));
      await flush();
      expect(s.requests).toHaveLength(1);
      s.requests[0].answer();
      await flush();
      expect(s.requests.at(-1)?.args.p_pull).toBeDefined();
    }
  });

  it("waits for all of them, not the first that ends; a record it does not name does not wait", async () => {
    const s = await setup();
    void s.store.updateNode(SUB, { title: "x" });
    void s.store.updateChunk(STEP, { title: "x" });
    void s.store.updateNode(ITEM, TO16, { pull: { nodes: PULL.nodes, chunks: PULL.chunks } });
    s.requests[0].answer();
    await flush();
    expect(s.requests).toHaveLength(2);
    void s.store.createNode({ ...baseEntities.node, title: "Free", parentId: null, x: 9, y: 9 - 1 } as never, { id: OTHER });
    await flush();
    expect(s.requests.at(-1)?.name).toBe("create_node");
    s.requests[1].answer();
    await flush();
    expect(s.requests.at(-1)?.args.p_pull).toBeDefined();
  });

  it("a named step waits for a write to its task (a new order of its steps)", async () => {
    const s = await setup();
    void s.store.updateBit(TASK, { title: "x" });
    void s.store.updateNode(ITEM, TO16, { pull: { chunks: PULL.chunks } });
    await flush();
    expect(s.requests).toHaveLength(1);
  });

  it("a later write to a pulled record shows over it, and stays when the pull is rolled back", async () => {
    const s = await setup();
    const pull = settle(pullAll(s.store));
    void s.store.updateBit(TASK, { deadline: day(5), deadlineAllDay: true });
    expect(s.shown()).toEqual({ ...AFTER, task: day(5) });
    s.refusal.current = { status: "rejected", result: null, changes: {}, rejection: { code: "invalid_input" } };
    s.requests[0].answer();
    await pull;
    expect(s.shown()).toEqual({ ...BEFORE, task: day(5) });
  });
});

describe("an unknown outcome", () => {
  const verdict = async (s: Setup, run: Promise<unknown>) => {
    const error = await run;
    expect(error).toBeInstanceOf(WriteOutcomeUnknownError);
    expect(s.rpc).toHaveBeenCalledTimes(1);
    return (error as WriteOutcomeUnknownError).kept;
  };

  it("written and only the answer lost: kept, nothing told", async () => {
    const s = await setup();
    const run = settle(pullAll(s.store));
    s.requests[0].commit();
    s.requests[0].lose();
    expect(await verdict(s, run)).toBe(true);
    expect(s.shown()).toEqual(AFTER);
    expect(s.reportFailure).not.toHaveBeenCalled();
  });

  // What no longer keeps an entry behind: the server left it, or it is where it should be.
  type Change = (s: Setup) => void;
  const settled: [string, Change][] = [
    ["finished", (s) => s.elsewhere("bits", TASK, { status: "complete" })],
    ["pulled further", (s) => s.elsewhere("bits", TASK, { deadline: day(3) })],
    ["left without a date", (s) => s.elsewhere("bits", TASK, { deadline: null })],
    ["trashed", (s) => s.elsewhere("bits", TASK, { deleted_at: 5 })],
    ["archived", (s) => s.elsewhere("bits", TASK, { archived_at: 5 })],
    ["moved out", (s) => s.elsewhere("bits", TASK, { parent_id: OTHER })],
    ["moved into a trashed sub-project", (s) => {
      s.elsewhere("nodes", SUB, { deleted_at: 5 });
      s.elsewhere("bits", TASK, { parent_id: SUB });
    }],
    ["deleted for good", (s) => void s.rows.bits.delete(TASK)],
  ];
  const TASK_AND_STEP = { bits: PULL.bits, chunks: PULL.chunks };
  it.each(settled.filter(([name]) => !["finished", "pulled further", "left without a date"].includes(name)))(
    "kept when a named task was %s, its named step with it",
    async (_name, change) => {
      const s = await setup();
      const run = settle(s.store.updateNode(ITEM, TO16, { pull: TASK_AND_STEP }));
      s.elsewhere("nodes", ITEM, { deadline: day(16) });
      change(s);
      s.requests[0].lose();
      expect(await verdict(s, run)).toBe(true);
    },
  );

  it.each(settled)("kept when the server left an entry, %s in another tab, whether this tab had read that or not", async (_name, change) => {
    for (const read of [false, true]) {
      const s = await setup();
      const only = { pull: { bits: PULL.bits } };
      if (read) {
        change(s);
        await s.snapshot.refetch();
      }
      const run = settle(s.store.updateNode(ITEM, TO16, only));
      if (!read) change(s);
      // Written, and the entry left as it was.
      s.elsewhere("nodes", ITEM, { deadline: day(16) });
      s.requests[0].lose();
      expect(await verdict(s, run), `read before: ${read}`).toBe(true);
      expect(s.reportFailure).not.toHaveBeenCalled();
    }
  });

  it.each<[string, Change]>([
    ["a sub-project", (s) => void s.rows.nodes.set(SUB, { ...s.rows.nodes.get(SUB)!, deadline: day(23) })],
    ["a task", (s) => void s.rows.bits.set(TASK, { ...s.rows.bits.get(TASK)!, deadline: day(22) })],
    ["a step", (s) => void s.rows.chunks.set(STEP, { ...s.rows.chunks.get(STEP)!, time: day(20), time_all_day: true })],
  ])("not kept while one named entry (%s) is still later, told once: the server left it for the record above, or never wrote", async (_name, late) => {
    const s = await setup();
    const run = settle(pullAll(s.store));
    s.requests[0].commit();
    late(s);
    s.requests[0].lose();
    expect(await verdict(s, run)).toBe(false);
    expect(s.reportFailure).toHaveBeenCalledTimes(1);
  });

  it.each<[string, Change]>([
    ["trashed", (s) => s.elsewhere("nodes", SUB, { deleted_at: 5 })],
    ["archived", (s) => s.elsewhere("nodes", SUB, { archived_at: 5 })],
    ["moved to Home", (s) => s.elsewhere("nodes", SUB, { parent_id: null })],
  ])("a sub-project that was %s is not left behind, nor is a task in it", async (_name, change) => {
    const s = await setup();
    const run = settle(s.store.updateNode(ITEM, TO16, { pull: { nodes: PULL.nodes, bits: PULL.bits } }));
    s.elsewhere("nodes", ITEM, { deadline: day(16) });
    s.elsewhere("bits", TASK, { parent_id: SUB });
    change(s);
    s.requests[0].lose();
    expect(await verdict(s, run)).toBe(true);
  });

  it("a task that is late inside a live sub-project is left behind", async () => {
    const s = await setup();
    s.elsewhere("bits", TASK, { parent_id: SUB });
    await s.snapshot.refetch();
    const run = settle(s.store.updateNode(ITEM, TO16, { pull: { bits: PULL.bits } }));
    s.elsewhere("nodes", ITEM, { deadline: day(16) });
    s.requests[0].lose();
    expect(await verdict(s, run)).toBe(false);
  });

  it("an unfinished step of a finished task is left behind, two sub-projects down and under one without a date", async () => {
    const s = await setup();
    s.rows.nodes.set(OTHER, { ...s.rows.nodes.get(SUB)!, id: OTHER, parent_id: SUB, level: 2, deadline: null });
    s.elsewhere("bits", TASK, { parent_id: OTHER, status: "complete" });
    await s.snapshot.refetch();
    const run = settle(s.store.updateNode(ITEM, TO16, { pull: { chunks: PULL.chunks } }));
    s.elsewhere("nodes", ITEM, { deadline: day(16) });
    s.requests[0].lose();
    expect(await verdict(s, run)).toBe(false);
  });

  it("an all-day entry on the day of a timed deadline is later than it, a timed one before it is not", async () => {
    for (const [allDay, kept] of [[true, false], [false, true]] as const) {
      const s = await setup();
      const at = { deadline: day(16) + 15 * 3_600_000, deadlineAllDay: false };
      const run = settle(
        s.store.updateNode(ITEM, at, { pull: { nodes: [{ id: SUB, ...at }], bits: [{ id: TASK, ...at }], chunks: [{ id: STEP, time: at.deadline, timeAllDay: false }] } }),
      );
      s.requests[0].commit();
      s.elsewhere("chunks", STEP, { time: day(16), time_all_day: allDay });
      s.requests[0].lose();
      expect(await verdict(s, run), `all day: ${allDay}`).toBe(kept);
    }
  });

  it("an item left without a date reads as not kept, in a call that did not name one too", async () => {
    const s = await setup();
    const run = settle(s.store.updateNode(ITEM, { title: "Item" }, { pull: PULL }));
    s.elsewhere("nodes", ITEM, { deadline: null });
    s.requests[0].lose();
    expect(await verdict(s, run)).toBe(false);
  });

  it("judges by the time on the deadline's own day", async () => {
    for (const [hour, kept] of [[15, true], [16, false]] as const) {
      const s = await setup();
      const at = { deadline: day(16) + 15 * 3_600_000, deadlineAllDay: false };
      const run = settle(s.store.updateNode(ITEM, at, { pull: { bits: [{ id: TASK, ...at }] } }));
      s.elsewhere("nodes", ITEM, { deadline: at.deadline, deadline_all_day: false });
      s.elsewhere("bits", TASK, { deadline: day(16) + hour * 3_600_000, deadline_all_day: false });
      s.requests[0].lose();
      expect(await verdict(s, run), `${hour}:00`).toBe(kept);
    }
  });

  it("a task's own save is judged by its named steps", async () => {
    for (const [values, kept] of [[{}, false], [{ status: "complete" }, true], [{ time: null }, true]] as const) {
      const s = await setup();
      const run = settle(s.store.updateBit(TASK, TO16, { pull: { chunks: PULL.chunks } }));
      s.elsewhere("bits", TASK, { deadline: day(16) });
      s.elsewhere("chunks", STEP, values);
      s.requests[0].lose();
      expect(await verdict(s, run)).toBe(kept);
    }
  });

  it("a second pull that is lost right after a first one committed late is not kept by the first one's changes", async () => {
    vi.useFakeTimers();
    const s = await setup({ requestTimeoutMs: 1_000 });
    const answer = s.fetchSnapshot.getMockImplementation()!;
    s.fetchSnapshot.mockImplementation(async () => {
      await new Promise((resolve) => setTimeout(resolve, 50));
      return answer();
    });
    void settle(s.store.updateNode(ITEM, TO16, { pull: { nodes: PULL.nodes } }));
    const second = settle(s.store.updateNode(ITEM, TO16, { pull: { nodes: PULL.nodes, bits: PULL.bits } }));
    await vi.advanceTimersByTimeAsync(1_100);
    s.requests[0].answer();
    await vi.advanceTimersByTimeAsync(0);
    expect(s.requests).toHaveLength(2);
    s.requests[1].lose();
    await vi.advanceTimersByTimeAsync(500);
    expect(((await second) as WriteOutcomeUnknownError).kept).toBe(false);
    expect(s.shown()).toMatchObject({ item: day(16), sub: day(16), task: day(22) });
    expect(s.reportFailure).toHaveBeenCalledTimes(1);
  });

  it("never written: not kept, told once", async () => {
    const s = await setup();
    const run = settle(pullAll(s.store));
    s.requests[0].lose();
    expect(await verdict(s, run)).toBe(false);
    expect(s.reportFailure).toHaveBeenCalledTimes(1);
  });

  describe("with the item's deadline unchanged", () => {
    // The item is at the 16th already, here and on the server.
    const already = async (options = {}) => {
      const s = await setup(options);
      s.elsewhere("nodes", ITEM, { deadline: day(16) });
      await s.snapshot.refetch();
      return s;
    };

    it("written: kept", async () => {
      const s = await already();
      const run = settle(pullAll(s.store));
      s.requests[0].commit();
      s.requests[0].lose();
      expect(await verdict(s, run)).toBe(true);
    });

    it("never written: not kept, though the item's row holds what was sent", async () => {
      const s = await already();
      const run = settle(pullAll(s.store));
      s.requests[0].lose();
      expect(await verdict(s, run)).toBe(false);
      expect(s.shown()).toEqual({ ...BEFORE, item: day(16) });
    });

    it("never written, and another tab changed an entry only: not kept, since the entries are still late", async () => {
      const s = await already();
      const run = settle(pullAll(s.store));
      s.elsewhere("bits", TASK, { title: "Elsewhere" });
      s.requests[0].lose();
      expect(await verdict(s, run)).toBe(false);
    });

    it("never written, and the item renamed in another tab: not kept, since the entries are still late", async () => {
      const s = await already();
      const run = settle(pullAll(s.store));
      s.elsewhere("nodes", ITEM, { title: "Elsewhere" });
      s.requests[0].lose();
      expect(await verdict(s, run)).toBe(false);
    });
  });

  it("never written, and another tab gave the item the same deadline and renamed an entry: not kept", async () => {
    const s = await setup();
    const run = settle(pullAll(s.store));
    s.elsewhere("nodes", ITEM, { deadline: day(16) });
    s.elsewhere("bits", TASK, { title: "Elsewhere" });
    s.requests[0].lose();
    expect(await verdict(s, run)).toBe(false);
    expect(s.reportFailure).toHaveBeenCalledTimes(1);
  });

  it("never written, while another tab renamed the item and an entry: not kept, since the item has another deadline", async () => {
    const s = await setup();
    const run = settle(pullAll(s.store));
    s.elsewhere("nodes", ITEM, { title: "Elsewhere" });
    s.elsewhere("bits", TASK, { title: "Elsewhere" });
    s.requests[0].lose();
    expect(await verdict(s, run)).toBe(false);
  });

  it("still open when the refetch answers: not known, nothing told; the late answer's refetch brings everything", async () => {
    vi.useFakeTimers();
    const s = await setup({ requestTimeoutMs: 1_000 });
    const run = settle(pullAll(s.store));
    await vi.advanceTimersByTimeAsync(1_000);
    expect(await verdict(s, run)).toBeNull();
    expect(s.shown()).toEqual(BEFORE);
    s.requests[0].answer();
    await vi.advanceTimersByTimeAsync(0);
    expect(s.shown()).toEqual(AFTER);
    expect(s.reportFailure).not.toHaveBeenCalled();
  });
});

describe("a pull that expires unsent", () => {
  it("rolls everything back, is never sent, and leaves the free records free", async () => {
    vi.useFakeTimers();
    const s = await setup({ requestTimeoutMs: 1_000 });
    void settle(s.store.updateBit(TASK, { title: "x" }));
    const run = settle(pullAll(s.store));
    const behind = settle(s.store.updateNode(ITEM, { title: "Behind" }));
    await vi.advanceTimersByTimeAsync(1_999);
    expect(s.requests).toHaveLength(1);
    await vi.advanceTimersByTimeAsync(1);
    expect(await run).toBeInstanceOf(Error);
    expect(s.shown()).toEqual(BEFORE);
    // What waited behind the pull on the project's own chain goes out now.
    expect(s.requests.map((r) => r.args.p_changes?.title)).toEqual(["x", "Behind"]);
    s.requests[1].answer();
    expect(await behind).toBeNull();
    // The task's own request still hangs: a write to the project goes out, one to the task waits.
    void settle(s.store.updateNode(ITEM, { title: "Free" }));
    void settle(s.store.updateNode(SUB, { title: "Free" }));
    void settle(s.store.updateBit(TASK, { title: "Waits" }));
    await vi.advanceTimersByTimeAsync(0);
    expect(s.requests.slice(2).map((r) => [r.args.p_id, r.args.p_changes?.title])).toEqual([[ITEM, "Free"], [SUB, "Free"]]);
    expect(s.requests.filter((r) => r.args.p_id === TASK)).toHaveLength(1);
    expect(s.requests.some((r) => r.args.p_pull)).toBe(false);
    s.requests[0].answer();
    await vi.advanceTimersByTimeAsync(0);
    expect(s.requests.filter((r) => r.args.p_id === TASK)).toHaveLength(2);
    expect(s.requests.some((r) => r.args.p_pull)).toBe(false);
  });
});

describe("updateChunk with report: false", () => {
  const edit = (s: Setup) => settle(s.store.updateChunk(STEP, { time: day(26), timeAllDay: true }, { report: false, language: "ko" }));

  it("a refusal and an error are the caller's to tell", async () => {
    for (const end of ["refuse", "lose"] as const) {
      const s = await setup();
      const run = edit(s);
      if (end === "refuse") {
        s.refusal.current = { status: "rejected", result: null, changes: {}, rejection: { code: "deadline_exceeds_parent", table: "bits" } };
        s.requests[0].answer();
      } else s.requests[0].lose();
      const error = await run;
      expect(error).toBeInstanceOf(end === "refuse" ? WriteRejectedError : WriteOutcomeUnknownError);
      expect(isReportedFailure(error)).toBe(false);
      expect(s.reportFailure).not.toHaveBeenCalled();
      expect(s.shown()).toEqual(BEFORE);
    }
  });

  it("without it the store tells, as before", async () => {
    const s = await setup();
    const run = settle(s.store.updateChunk(STEP, { time: day(26) }));
    s.requests[0].lose();
    await run;
    expect(s.reportFailure).toHaveBeenCalledTimes(1);
  });

  it("offline the store tells once, in the given language; a pull too, with nothing shown", async () => {
    const s = await setup({ offline: () => true });
    expect(await edit(s)).toBeInstanceOf(WriteOfflineError);
    expect(s.reportOffline.mock.calls).toEqual([["ko"]]);
    expect(await settle(pullAll(s.store, { report: false, language: "ko" }))).toBeInstanceOf(WriteOfflineError);
    expect(s.shown()).toEqual(BEFORE);
    expect(s.rpc).not.toHaveBeenCalled();
  });
});
