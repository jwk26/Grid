import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { baseEntities } from "@/lib/db/boundary-cases";
import { bitToRow, chunkToRow, nodeToRow } from "@/lib/db/row-mapping";
import type { Chunk } from "@/lib/db/schema";
import { SnapshotStore, type Envelope } from "@/lib/db/snapshot-store";
import type { GriddoSupabaseClient } from "@/lib/db/supabase-client";
import { createSupabaseStore } from "@/lib/db/supabase-store";
import { WriteOfflineError, WriteOutcomeUnknownError, WriteRejectedError } from "@/lib/db/write-errors";
import { orderAfter } from "@/lib/utils/step-place";

// updateChunk() with a place (Task 330; SCHEMA Hook 3, "A step's place with its date"): a step's date and its place as
// one pending write. The server here goes by the arguments that it really gets, and its commit and its answer are two
// steps. The real function is met in supabase/tests/supabase-store.db.test.ts.

const USER = "00000000-0000-4000-8000-0000000000aa";
const uuid = (n: number) => `00000000-0000-4000-8000-${String(n).padStart(12, "0")}`;
const NODE = uuid(1);
const BIT = uuid(2);
const [A, B, C, GONE] = [11, 12, 13, 99].map(uuid);
const NAME: Record<string, string> = { [A]: "a", [B]: "b", [C]: "c" };

type RpcResult = { data: unknown; error: { message: string } | null; status: number };
type Args = { p_id: string; p_changes: { time?: number; time_all_day?: boolean; description?: string }; p_place?: { after: string | null }; p_chunk_ids?: string[] };
const LOST: RpcResult = { data: null, error: { message: "Failed to fetch" }, status: 0 };
const BOOM: RpcResult = { data: null, error: { message: "boom" }, status: 400 };

async function setup(options: { orders?: number[]; offline?: boolean; days?: (number | null)[] } = {}) {
  const orders = options.orders ?? [0, 1, 2];
  const days = options.days ?? [25, 27, 31];
  let stored: Chunk[] = days.map((time, n) => ({ ...baseEntities.chunk, id: uuid(11 + n), parentId: BIT, time, timeAllDay: false, order: orders[n] }));
  // Another tab made a project of the task: the task and its steps are gone.
  let isProject = false;
  const project = nodeToRow({ ...baseEntities.node, id: NODE }, USER);
  const task = bitToRow({ ...baseEntities.bit, id: BIT, parentId: NODE } as never, USER);
  const listed = () => stored.toSorted((a, b) => a.order - b.order || (a.id < b.id ? -1 : 1));
  const row = (chunk: Chunk) => chunkToRow(chunk, USER);
  const numbered = (ids: readonly string[]) => {
    const before = stored;
    stored = stored.map((chunk) => ({ ...chunk, order: ids.indexOf(chunk.id) }));
    return stored.filter((chunk, n) => chunk.order !== before[n].order).map(({ id }) => id);
  };
  const commit = (name: string, args: Args): Envelope => {
    const written = new Set<string>();
    if (name === "delete_chunk") {
      stored = stored.filter(({ id }) => id !== args.p_id);
      return { status: "applied", result: null, changes: { chunks: { upserted: [], deleted: [args.p_id] } } };
    }
    if (name === "reorder_chunks") numbered(args.p_chunk_ids!).forEach((id) => written.add(id));
    if (name === "update_chunk") {
      const { time, time_all_day } = args.p_changes;
      stored = stored.map((chunk) => (chunk.id === args.p_id ? { ...chunk, time: time ?? chunk.time, timeAllDay: time_all_day ?? chunk.timeAllDay } : chunk));
      written.add(args.p_id);
      const order = args.p_place ? orderAfter(listed(), args.p_id, args.p_place.after) : null;
      if (order) numbered(order).forEach((id) => written.add(id));
    }
    return {
      status: "applied", result: null,
      changes: {
        chunks: { upserted: stored.filter(({ id }) => written.has(id)).map(row) as never, deleted: [] },
        // As the real function answers a date: the task and its project come along.
        ...(name === "update_chunk" ? { bits: { upserted: [task] as never, deleted: [] }, nodes: { upserted: [project] as never, deleted: [] } } : {}),
      },
    };
  };
  const requests: { name: string; args: Args; commit: () => RpcResult; answer: (result?: RpcResult) => Promise<void> }[] = [];
  const rpc = vi.fn((name: string, args: Args) => new Promise<RpcResult>((resolve) => {
    let mine: RpcResult | undefined;
    const run = () => (mine ??= { data: commit(name, args), error: null, status: 200 });
    requests.push({ name, args, commit: run, answer: async (result) => { resolve(result ?? run()); await vi.advanceTimersByTimeAsync(0); } });
  }));
  const readNow = () => ({
    nodes: [project], bits: isProject ? [] : [task], chunks: stored.map(row), scratch_breakdowns: [], staged_candidates: [],
  });
  let openReads: (() => void)[] | null = null;
  const fetchSnapshot = vi.fn(async () => {
    if (openReads !== null) await new Promise<void>((resolve) => openReads!.push(resolve));
    return readNow();
  });
  const snapshot = new SnapshotStore({ fetchSnapshot: fetchSnapshot as never, requestTimeoutMs: 1_000 });
  await snapshot.load();
  const reportFailure = vi.fn();
  const reportOffline = vi.fn();
  const store = createSupabaseStore(snapshot, () => ({ rpc }) as unknown as GriddoSupabaseClient, { reportFailure, reportOffline, isOffline: () => options.offline === true });
  return {
    store, snapshot, rpc, requests, fetchSnapshot, reportFailure, reportOffline,
    /** From now on a read answers only when the returned function is called, with what the server has then. */
    holdReads: () => {
      openReads = [];
      return async () => {
        const open = openReads ?? [];
        openReads = null;
        open.forEach((answer) => answer());
        await vi.advanceTimersByTimeAsync(0);
      };
    },
    becomeProject: () => void ((isProject = true), (stored = [])),
    /** A date that takes its place by itself. */
    date: (id: string, time: number, waiting: string[] = [], more: { extendParent?: boolean } = {}) =>
      store.updateChunk(id, { time }, { ...more, place: { by: "date", waiting } }).then(() => null, (error: unknown) => error),
    sent: () => requests.map(({ name, args }) => (name === "update_chunk" ? `${NAME[args.p_id]}${args.p_changes.time}${args.p_place ? ` after ${args.p_place.after === null ? "none" : NAME[args.p_place.after]}` : ""}` : name)),
    list: listed,
    server: () => listed().map(({ id, time }) => `${NAME[id]}${time}`).join(" "),
    change: (to: (chunks: Chunk[]) => Chunk[]) => void (stored = to(stored)),
    /** "a25 c26 b27", and the places when they are not 0, 1, 2 …. */
    shown: async () => {
      const steps = await store.getChunks(BIT);
      const text = steps.map(({ id, time }) => `${NAME[id]}${time}`).join(" ");
      return steps.every(({ order }, n) => order === n) ? text : `${text} at ${steps.map(({ order }) => order).join(",")}`;
    },
    /** Its end as a value: `null` when it was saved. */
    save: (id: string, time: number, after: string | null | undefined, more: { report?: false; extendParent?: boolean } = {}) =>
      store.updateChunk(id, { time }, { ...more, ...(after === undefined ? {} : { place: { after } }) }).then(() => null, (error: unknown) => error),
  };
}
const kept = async (settled: Promise<unknown>) => {
  const error = await settled;
  expect(error).toBeInstanceOf(WriteOutcomeUnknownError);
  return (error as WriteOutcomeUnknownError).kept;
};

beforeEach(() => vi.useFakeTimers());
afterEach(() => vi.useRealTimers());

describe("a step's date with its place", () => {
  it("shows both at once as one request, and the answer changes nothing more", async () => {
    const t = await setup();
    const settled = t.save(C, 26, A);
    expect(await t.shown()).toBe("a25 c26 b27");
    expect(t.requests.map(({ name, args }) => [name, args])).toEqual([
      ["update_chunk", { p_id: C, p_changes: { time: 26 }, p_extend_parent: false, p_place: { after: A } }],
    ]);
    await t.requests[0].answer();
    expect(await settled).toBeNull();
    expect(await t.shown()).toBe("a25 c26 b27");
  });

  it("first, and together with the task's deadline", async () => {
    const t = await setup();
    void t.save(B, 20, null, { extendParent: true });
    expect(await t.shown()).toBe("b20 a25 c31");
    expect(t.requests[0].args).toMatchObject({ p_extend_parent: true, p_place: { after: null } });
  });

  it("without a place the request has no new argument and no order shows", async () => {
    const t = await setup();
    void t.save(C, 26, undefined);
    expect(await t.shown()).toBe("a25 b27 c26");
    expect(t.requests[0].args).toStrictEqual({ p_id: C, p_changes: { time: 26 }, p_extend_parent: false });
  });

  it.each([
    ["no date", { title: "x" }, { after: A }], ["a date that is cleared", { time: null }, { after: A }],
    ["the step itself", { time: 5 }, { after: C }], ["no id", { time: 5 }, { after: "x" }],
    ["another key", { time: 5 }, { after: A, before: B }], ["no key", { time: 5 }, {}],
  ])("throws before it sends: %s", async (_name, data, place) => {
    const t = await setup();
    await expect(t.store.updateChunk(C, data, { place: place as never })).rejects.toThrow();
    expect(t.rpc).not.toHaveBeenCalled();
    expect(await t.shown()).toBe("a25 b27 c31");
  });

  it("takes both back together when it is refused, and tells it once, or leaves that to the caller", async () => {
    const refusal: RpcResult = { data: { status: "rejected", result: null, changes: {}, rejection: { code: "deadline_exceeds_parent", table: "bits" } }, error: null, status: 200 };
    for (const [answer, report, told] of [[refusal, undefined, 1], [refusal, false, 0], [BOOM, undefined, 1]] as const) {
      const t = await setup();
      const settled = t.save(C, 26, A, report === false ? { report } : {});
      await t.requests[0].answer(answer);
      const error = await settled;
      expect(error instanceof WriteRejectedError).toBe(answer === refusal);
      expect(await t.shown()).toBe("a25 b27 c31");
      expect(t.reportFailure).toHaveBeenCalledTimes(told);
      expect(t.rpc).toHaveBeenCalledTimes(1);
    }
  });

  it("offline nothing is sent and nothing shows", async () => {
    const t = await setup({ offline: true });
    expect(await t.save(C, 26, A)).toBeInstanceOf(WriteOfflineError);
    expect(await t.shown()).toBe("a25 b27 c31");
    expect(t.rpc).not.toHaveBeenCalled();
    expect(t.reportOffline).toHaveBeenCalledTimes(1);
  });

  it("a named step that this tab does not have, or of another task: the date alone shows, and the place still goes", async () => {
    const t = await setup({ orders: [0, 4, 9] });
    void t.save(C, 26, GONE);
    expect(await t.shown()).toBe("a25 b27 c26 at 0,4,9");
    expect(t.requests[0].args.p_place).toEqual({ after: GONE });
    await t.requests[0].answer();
    expect(await t.shown()).toBe("a25 b27 c26 at 0,4,9");
  });

  it("gaps and equal orders show as they are saved, equal ones by id", async () => {
    for (const [orders, wanted] of [[[3, 3, 3], "a25 c26 b27"], [[5, 0, 9], "b27 a25 c26"]] as const) {
      const t = await setup({ orders: [...orders] });
      void t.save(C, 26, A);
      expect(await t.shown()).toBe(wanted);
      await t.requests[0].answer();
      expect(await t.shown()).toBe(wanted);
    }
  });
});

describe("a step's place beside other writes of its task", () => {
  it("waits for an order by hand and shows on top of it", async () => {
    const t = await setup();
    void t.store.reorderChunks(BIT, [C, B, A]);
    const settled = t.save(A, 26, C);
    expect(await t.shown()).toBe("c31 a26 b27");
    expect(t.requests).toHaveLength(1);
    await t.requests[0].answer();
    expect(await t.shown()).toBe("c31 a26 b27");
    await t.requests[1].answer();
    expect(await settled).toBeNull();
    expect(await t.shown()).toBe("c31 a26 b27");
  });

  it("shows a whole order also when the one by hand under it is refused, and then what the server made of it", async () => {
    const t = await setup();
    t.store.reorderChunks(BIT, [C, A, B]).catch(() => undefined);
    void t.save(C, 26, A);
    await t.requests[0].answer(BOOM);
    expect(await t.shown()).toBe("a25 c26 b27");
    await t.requests[1].answer();
    expect(await t.shown()).toBe("a25 c26 b27");
  });

  it("given up unsent behind a write that hangs: both go back, it is told once and never sent", async () => {
    const t = await setup();
    t.store.reorderChunks(BIT, [A, B, C]).catch(() => undefined);
    const settled = t.save(C, 26, A);
    await vi.advanceTimersByTimeAsync(2_000);
    expect(await settled).toBeInstanceOf(Error);
    expect(await t.shown()).toBe("a25 b27 c31");
    expect(t.reportFailure).toHaveBeenCalledTimes(1);
    await t.requests[0].answer();
    expect(t.requests.map(({ name }) => name)).toEqual(["reorder_chunks"]);
  });

  it("two places, the first refused: its date and its place go back at once", async () => {
    const t = await setup();
    const first = t.save(C, 20, null);
    void t.save(B, 24, A);
    expect(await t.shown()).toBe("c20 a25 b24");
    await t.requests[0].answer(BOOM);
    expect(await first).toBeInstanceOf(Error);
    expect(await t.shown()).toBe("a25 b24 c31");
    await t.requests[1].answer();
    expect(await t.shown()).toBe("a25 b24 c31");
  });

  it("another step is deleted while it is on its way: the delete waits, and the step does not come back", async () => {
    const t = await setup();
    void t.save(C, 26, A);
    void t.store.deleteChunk(B);
    expect(t.requests.map(({ name }) => name)).toEqual(["update_chunk"]);
    await t.requests[0].answer();
    expect(t.requests.map(({ name }) => name)).toEqual(["update_chunk", "delete_chunk"]);
    await t.requests[1].answer();
    expect(await t.shown()).toBe("a25 c26");
  });
});

describe("a step's place after an unknown outcome", () => {
  it.each([["saved", true, "a25 c26 b27"], ["not saved", false, "a25 b27 c31"], ["not read", null, "a25 b27 c31"]] as const)(
    "%s: kept %s, by the date", async (state, verdict, shown) => {
      const t = await setup();
      const settled = t.save(C, 26, A);
      if (state === "saved") t.requests[0].commit();
      if (state === "not read") t.fetchSnapshot.mockRejectedValue(new Error("offline"));
      await t.requests[0].answer(LOST);
      expect(await kept(settled)).toBe(verdict);
      expect(await t.shown()).toBe(shown);
      expect(t.reportFailure).toHaveBeenCalledTimes(verdict === false ? 1 : 0);
      expect(t.rpc).toHaveBeenCalledTimes(1);
    },
  );

  it("is not known past the time limit while the request is open; its late end is read", async () => {
    const t = await setup();
    const settled = t.save(C, 26, A);
    await vi.advanceTimersByTimeAsync(1_000);
    expect(await kept(settled)).toBeNull();
    expect(await t.shown()).toBe("a25 b27 c31");
    await t.requests[0].answer();
    expect(await t.shown()).toBe("a25 c26 b27");
  });

  it("another tab changed the order since: the date says it was saved", async () => {
    const t = await setup();
    const settled = t.save(C, 26, A);
    t.requests[0].commit();
    t.change((chunks) => chunks.map((chunk) => ({ ...chunk, order: 2 - chunk.order })));
    await t.requests[0].answer(LOST);
    expect(await kept(settled)).toBe(true);
  });

  it.each([["saved", true], ["not saved", false]] as const)("a date that it had already, %s: the place decides", async (state, verdict) => {
    for (const after of [A, null]) {
      const t = await setup();
      const settled = t.save(C, 31, after);
      if (state === "saved") t.requests[0].commit();
      await t.requests[0].answer(LOST);
      expect(await kept(settled)).toBe(verdict);
    }
  });

  it("a date that it had already, and the named step is gone: kept, since there was nothing to move", async () => {
    const t = await setup();
    const settled = t.save(C, 31, A);
    t.change((chunks) => chunks.filter(({ id }) => id !== A));
    await t.requests[0].answer(LOST);
    expect(await kept(settled)).toBe(true);
  });

  it("the same day at a time instead of all day is another date", async () => {
    const t = await setup();
    const settled = t.store.updateChunk(C, { time: 31, timeAllDay: true }, { place: { after: A } }).then(() => null, (error: unknown) => error);
    t.requests[0].commit();
    t.change((chunks) => chunks.map((chunk) => ({ ...chunk, order: 2 - chunk.order })));
    await t.requests[0].answer(LOST);
    expect(await kept(settled)).toBe(true);
  });

  it("an earlier choice of the same date was saved since: this one was not, and is not taken for it", async () => {
    const t = await setup();
    void t.save(C, 26, undefined);
    void t.save(C, 28, undefined);
    const settled = t.save(C, 26, A);
    await t.requests[0].answer();
    await t.requests[1].answer(BOOM);
    await t.requests[2].answer(LOST);
    expect(await kept(settled)).toBe(false);
    expect(await t.shown()).toBe("a25 b27 c26");
  });
});

describe("a step that is placed by its date as the request goes out", () => {
  const settle = (ms = 0) => vi.advanceTimersByTimeAsync(ms);
  const REFUSED: RpcResult = { data: { status: "rejected", result: null, changes: {}, rejection: { code: "deadline_exceeds_parent", table: "bits" } }, error: null, status: 200 };

  it("shows second at once, and the request names the first", async () => {
    const t = await setup();
    const settled = t.date(C, 26);
    expect(await t.shown()).toBe("a25 c26 b27");
    expect(t.requests.map(({ name, args }) => [name, args])).toEqual([
      ["update_chunk", { p_id: C, p_changes: { time: 26 }, p_extend_parent: false, p_place: { after: A } }],
    ]);
    await t.requests[0].answer();
    expect(await settled).toBeNull();
    expect(await t.shown()).toBe("a25 c26 b27");
  });

  it("first, with the task's deadline in the same call", async () => {
    const t = await setup();
    const settled = t.date(C, 20, [], { extendParent: true });
    expect(await t.shown()).toBe("c20 a25 b27");
    expect(t.requests[0].args).toMatchObject({ p_extend_parent: true, p_place: { after: null } });
    await t.requests[0].answer();
    expect(await settled).toBeNull();
    expect(t.server()).toBe("c20 a25 b27");
    expect(await t.shown()).toBe("c20 a25 b27");
  });

  it("where no row moves it sends no place, and gaps stay", async () => {
    const t = await setup({ orders: [0, 4, 9] });
    void t.date(C, 30);
    expect(t.requests[0].args).toStrictEqual({ p_id: C, p_changes: { time: 30 }, p_extend_parent: false });
    expect(await t.shown()).toBe("a25 b27 c30 at 0,4,9");
  });

  it("gaps and equal numbers show as they are saved", async () => {
    for (const [orders, wanted] of [[[0, 4, 9], "a25 c26 b27"], [[3, 3, 3], "a25 c26 b27"]] as const) {
      const t = await setup({ orders: [...orders] });
      void t.date(C, 26);
      expect(await t.shown()).toBe(wanted);
      await t.requests[0].answer();
      expect(await t.shown()).toBe(wanted);
      expect(t.server()).toBe(wanted);
    }
  });

  it("a day without a time is its end, also where the same call makes it one", async () => {
    const at = (hour: number) => new Date(2027, 0, 5, hour).getTime();
    const t = await setup({ days: [at(9), at(15), at(20)] });
    void t.store.updateChunk(A, { time: at(0), timeAllDay: true }, { place: { by: "date", waiting: [] } });
    expect(t.requests[0].args.p_place).toEqual({ after: C });
  });

  it("equal numbers go by id, whatever the order in which the rows came", async () => {
    const t = await setup({ orders: [3, 3, 3] });
    t.change((chunks) => chunks.toReversed());
    await t.snapshot.refetch();
    void t.date(C, 26);
    expect(t.sent()).toEqual(["c26 after a"]);
    expect(await t.shown()).toBe("a25 c26 b27");
  });

  it("those that still wait count as undated", async () => {
    const t = await setup({ days: [1, 3, 5] });
    void t.date(C, 2, [B]);
    void t.date(B, 2);
    await t.requests[0].answer();
    await t.requests[1].answer();
    expect(t.sent()).toEqual(["c2", "b2"]);
    expect(t.server()).toBe("a1 b2 c2");
  });

  it.each([["no date", { title: "x" }], ["a cleared date", { time: null }]])("throws before it sends: %s", async (_name, data) => {
    const t = await setup();
    await expect(t.store.updateChunk(C, data, { place: { by: "date", waiting: [] } })).rejects.toThrow();
    expect(t.rpc).not.toHaveBeenCalled();
  });

  describe("beside a delete of its neighbour", () => {
    const start = async () => {
      const t = await setup();
      const deleted = t.store.deleteChunk(A).then(() => null, (error: unknown) => error);
      const dated = t.date(C, 26);
      expect(t.sent()).toEqual(["delete_chunk"]);
      return { t, deleted, dated };
    };

    it("deleted: the one that is left", async () => {
      const { t, dated } = await start();
      await t.requests[0].answer();
      expect(t.sent()).toEqual(["delete_chunk", "c26 after none"]);
      await t.requests[1].answer();
      expect(await dated).toBeNull();
      expect(t.server()).toBe("c26 b27");
    });

    it("refused: the step is there, and is named", async () => {
      const { t } = await start();
      await t.requests[0].answer(BOOM);
      expect(t.sent()).toEqual(["delete_chunk", "c26 after a"]);
    });

    it.each([["it was deleted", true, "c26 after none", "c26 b27"], ["it was not", false, "c26 after a", "a25 c26 b27"]] as const)(
      "without an answer it waits for the read: %s", async (_name, isCommitted, wanted, server) => {
        const { t } = await start();
        const answerReads = t.holdReads();
        if (isCommitted) t.requests[0].commit();
        await t.requests[0].answer(LOST);
        expect(t.sent()).toEqual(["delete_chunk"]);
        await answerReads();
        expect(t.sent()).toEqual(["delete_chunk", wanted]);
        await t.requests[1].answer();
        expect(t.server()).toBe(server);
      },
    );

    it("without an answer past the time limit: it waits for the end of the request, and then for a read", async () => {
      const { t, dated } = await start();
      await settle(1_000);
      expect(t.sent()).toEqual(["delete_chunk"]);
      const answerReads = t.holdReads();
      await t.requests[0].answer();
      expect(t.sent()).toEqual(["delete_chunk"]);
      await answerReads();
      expect(t.sent()).toEqual(["delete_chunk", "c26 after none"]);
      await t.requests[1].answer();
      expect(await dated).toBeNull();
    });

    it("the read fails too: nothing is sent, it goes back and is told; the next date reads first, and is saved", async () => {
      const { t, deleted, dated } = await start();
      t.fetchSnapshot.mockRejectedValue(new Error("offline"));
      t.requests[0].commit();
      await t.requests[0].answer(LOST);
      expect(await kept(deleted)).toBeNull();
      const error = await dated;
      expect(error).toBeInstanceOf(Error);
      expect(error).not.toBeInstanceOf(WriteOutcomeUnknownError);
      expect(t.sent()).toEqual(["delete_chunk"]);
      expect(t.reportFailure).toHaveBeenCalledTimes(1);
      expect(await t.shown()).toBe("a25 b27 c31");
      t.fetchSnapshot.mockReset().mockResolvedValue({
        nodes: [], bits: [], scratch_breakdowns: [], staged_candidates: [],
        chunks: [B, C].map((id, n) => chunkToRow({ ...baseEntities.chunk, id, parentId: BIT, time: [27, 31][n], order: n + 1 }, USER)),
      } as never);
      const again = t.date(C, 26);
      expect(await t.shown()).toBe("a25 c26 b27");
      expect(t.sent()).toEqual(["delete_chunk"]);
      await settle();
      expect(t.sent()).toEqual(["delete_chunk", "c26 after none"]);
      await t.requests[1].answer();
      expect(await again).toBeNull();
    });

    it("a read that does not end: one time limit, and nothing is sent", async () => {
      const { t, dated } = await start();
      t.holdReads();
      await t.requests[0].answer(LOST);
      await settle(1_000);
      expect(await dated).toBeInstanceOf(Error);
      expect(t.sent()).toEqual(["delete_chunk"]);
      expect(await t.shown()).toBe("a25 b27 c31");
    });

    it("the account is left while it waits for the read: it never goes out", async () => {
      const { t, dated } = await start();
      const answerReads = t.holdReads();
      await t.requests[0].answer(LOST);
      t.snapshot.reset();
      const loaded = t.snapshot.load();
      await answerReads();
      await loaded;
      expect(await dated).toBeInstanceOf(Error);
      expect(t.sent()).toEqual(["delete_chunk"]);
      expect(t.reportFailure).not.toHaveBeenCalled();
      void t.date(C, 26);
      expect(t.sent()).toEqual(["delete_chunk", "c26 after a"]);
    });
  });

  it("a lost write elsewhere delays nothing, nor one of its own task a date without a place", async () => {
    const t = await setup();
    t.fetchSnapshot.mockRejectedValue(new Error("offline"));
    t.store.updateNode(NODE, { title: "x" }).catch(() => undefined);
    await t.requests[0].answer(LOST);
    t.store.updateChunk(A, { title: "x" }).catch(() => undefined);
    expect(t.requests).toHaveLength(2);
    void t.date(C, 26);
    await t.requests[1].answer();
    expect(t.requests[2].args.p_place).toEqual({ after: A });
    await t.requests[2].answer(LOST);
    void t.save(B, 28, undefined);
    void t.save(B, 28, C);
    expect(t.requests).toHaveLength(4);
    await t.requests[3].answer();
    expect(t.requests[4].args.p_place).toEqual({ after: C });
  });

  describe("two on their way", () => {
    const start = async () => {
      const t = await setup();
      const first = t.date(C, 20);
      const second = t.date(B, 22);
      expect(await t.shown()).toBe("c20 b22 a25");
      return { t, first, second };
    };

    it("both saved", async () => {
      const { t } = await start();
      await t.requests[0].answer();
      expect(t.sent()).toEqual(["c20 after none", "b22 after c"]);
      await t.requests[1].answer();
      expect(t.server()).toBe("c20 b22 a25");
      expect(await t.shown()).toBe(t.server());
    });

    it("the first refused: it goes back at once, and the second does not name it", async () => {
      const { t, first } = await start();
      await t.requests[0].answer(REFUSED);
      expect(await first).toBeInstanceOf(WriteRejectedError);
      expect(await t.shown()).toBe("b22 a25 c31");
      expect(t.sent()).toEqual(["c20 after none", "b22 after none"]);
      await t.requests[1].answer();
      expect(t.server()).toBe("b22 a25 c31");
    });

    it.each([["saved", true, "b22 after c", "c20 b22 a25"], ["not saved", false, "b22 after none", "b22 a25 c31"]] as const)(
      "the first without an answer, %s: the second waits for the read", async (_name, isCommitted, wanted, server) => {
        const { t, first } = await start();
        const answerReads = t.holdReads();
        if (isCommitted) t.requests[0].commit();
        await t.requests[0].answer(LOST);
        expect(t.sent()).toHaveLength(1);
        await answerReads();
        expect(await kept(first)).toBe(isCommitted);
        expect(t.sent()[1]).toBe(wanted);
        await t.requests[1].answer();
        expect(t.server()).toBe(server);
        expect(await t.shown()).toBe(server);
      },
    );

    it("the first answered after the time limit: the second has its place after it", async () => {
      const { t, first } = await start();
      await settle(1_000);
      expect(await kept(first)).toBeNull();
      const answerReads = t.holdReads();
      await t.requests[0].answer();
      expect(t.sent()).toHaveLength(1);
      await answerReads();
      expect(t.sent()[1]).toBe("b22 after c");
      await t.requests[1].answer();
      expect(t.server()).toBe("c20 b22 a25");
    });

    it("the first never ends: the second is given up unsent after twice the limit, and told", async () => {
      const { t, second } = await start();
      await settle(2_000);
      expect(await second).toBeInstanceOf(Error);
      expect(t.reportFailure).toHaveBeenCalledTimes(1);
      await t.requests[0].answer();
      expect(t.sent()).toEqual(["c20 after none"]);
      expect(await t.shown()).toBe("c20 a25 b27");
    });
  });

  describe("another tab, while it is on its way", () => {
    it("deleted the neighbour: the date is saved and the order stays", async () => {
      const t = await setup();
      const settled = t.date(C, 28);
      await t.requests[0].answer();
      expect(await settled).toBeNull();
      const again = t.date(C, 26);
      t.change((chunks) => chunks.filter(({ id }) => id !== A));
      await t.requests[1].answer();
      expect(await again).toBeNull();
      await t.snapshot.refetch();
      expect(await t.shown()).toBe("b27 c26 at 1,2");
    });

    it("moved a step: what shows is what was sent", async () => {
      const t = await setup();
      void t.date(C, 26);
      t.change((chunks) => chunks.map((chunk) => (chunk.id === A ? { ...chunk, order: 9 } : chunk)));
      await t.snapshot.refetch();
      expect(await t.shown()).toBe("b27 a25 c26");
      await t.requests[0].answer();
      expect(await t.shown()).toBe("b27 a25 c26");
    });

    it("moved a step where no place was sent: no row moves", async () => {
      const t = await setup();
      void t.date(C, 30);
      t.change((chunks) => chunks.map((chunk) => (chunk.id === C ? { ...chunk, order: -1 } : chunk)));
      await t.snapshot.refetch();
      expect(await t.shown()).toBe("c30 a25 b27 at -1,0,1");
    });

    it("made a project of the task: the answer brings nothing of it back, and one read follows", async () => {
      const t = await setup();
      void t.date(C, 26);
      t.requests[0].commit();
      t.becomeProject();
      await t.snapshot.refetch();
      const reads = t.fetchSnapshot.mock.calls.length;
      const answerReads = t.holdReads();
      await t.requests[0].answer();
      const { view } = t.snapshot.getState();
      expect([view.bits.size, view.chunks.size, view.nodes.size]).toEqual([0, 0, 1]);
      await answerReads();
      expect(t.fetchSnapshot).toHaveBeenCalledTimes(reads + 1);
    });
  });

  it.each([["saved", true, true], ["not saved", false, false]] as const)("a date that it had already, without an answer, %s", async (_name, isCommitted, verdict) => {
    const t = await setup({ orders: [1, 2, 0] });
    const settled = t.date(C, 31);
    expect(t.sent()).toEqual(["c31 after b"]);
    if (isCommitted) t.requests[0].commit();
    await t.requests[0].answer(LOST);
    expect(await kept(settled)).toBe(verdict);
  });
});

// SPEC's rule written a second time, on the server's own list: a step stands where a reader of the sentences puts it.
function wantedOrder(list: readonly Chunk[], id: string, at: number, waiting: readonly string[]): string[] {
  const ids = list.map((step) => step.id);
  const day = new Map(list.map((step) => [step.id, waiting.includes(step.id) ? null : step.time]));
  const here = ids.indexOf(id);
  const isDated = (one: string) => one !== id && day.get(one) !== null;
  const above = ids.slice(0, here).reverse().find(isDated);
  const below = ids.slice(here + 1).find(isDated);
  if ((!above || day.get(above)! <= at) && (!below || day.get(below)! >= at)) return ids;
  const rest = ids.filter((one) => one !== id);
  const notLater = rest.filter((one) => isDated(one) && day.get(one)! <= at);
  if (notLater.length > 0) rest.splice(rest.indexOf(notLater[notLater.length - 1]) + 1, 0, id);
  else rest.splice(rest.findIndex(isDated), 0, id);
  return rest;
}

describe("many writes of one task, by chance but the same each time", () => {
  it("every place that is saved is right on the list that the server has", async () => {
    let seed = 362;
    const random = (below: number) => {
      seed = (seed * 1_103_515_245 + 12_345) % 2_147_483_648;
      return Math.floor((seed / 2_147_483_648) * below);
    };
    const met: Record<string, number> = {};
    const count = (name: string) => void (met[name] = (met[name] ?? 0) + 1);
    for (let round = 0; round < 400; round += 1) {
      const size = 3 + random(4);
      const t = await setup({
        days: Array.from({ length: size }, () => (random(4) === 0 ? null : 1 + random(9))),
        orders: Array.from({ length: size }, (_, n) => (random(2) === 0 ? n * 3 : random(4))),
      });
      const waitingOf = new Map<string, string[]>();
      let isUnread = false;
      const calls = 2 + random(4);
      const settled: Promise<unknown>[] = [];
      for (let call = 0; call < calls; call += 1) {
        const steps = await t.store.getChunks(BIT);
        const step = steps[random(steps.length)];
        if (step === undefined) break;
        const kind = random(6);
        if (kind === 0) settled.push(t.store.deleteChunk(step.id).catch(() => undefined));
        else if (kind === 1) settled.push(t.store.reorderChunks(BIT, steps.map(({ id }) => id).reverse()).catch(() => undefined));
        else {
          const waiting = steps.filter(({ id }) => id !== step.id && random(5) === 0).map(({ id }) => id);
          waitingOf.set(`n${call}`, waiting);
          settled.push(t.store.updateChunk(step.id, { time: 1 + random(9), description: `n${call}` }, { place: { by: "date", waiting } }).catch(() => undefined));
        }
      }
      for (let turn = 0; turn < t.requests.length; turn += 1) {
        const { name, args, commit, answer } = t.requests[turn];
        const end = ["saved", "saved", "refused", "lost after", "lost before", "late", "no read"][random(7)];
        count(end);
        const check = () => {
          const before = t.list();
          commit();
          if (name !== "update_chunk") return;
          const wanted = wantedOrder(before, args.p_id, args.p_changes.time!, waitingOf.get(args.p_changes.description!)!);
          if (before.some(({ id }) => id === args.p_id)) expect(t.list().map(({ id }) => id)).toEqual(wanted);
          count(args.p_place ? "moved" : "stays");
        };
        if (end === "refused") await answer(BOOM);
        else if (end === "lost before") await answer(LOST);
        else {
          if (end === "late") await settle(1_000);
          if (end === "no read") isUnread = true;
          if (end === "no read") t.fetchSnapshot.mockRejectedValueOnce(new Error("offline"));
          check();
          await answer(end === "saved" || end === "late" ? undefined : LOST);
        }
        await settle();
      }
      await settle(3_000);
      await Promise.all(settled);
      // Without a read of its own, unless one has failed and the rows are still the old ones.
      if (!isUnread) expect(await t.store.getChunks(BIT)).toEqual(t.list());
      await t.snapshot.refetch();
      expect((await t.store.getChunks(BIT)).map(({ id }) => id)).toEqual(t.list().map(({ id }) => id));
    }
    for (const name of ["saved", "refused", "lost after", "lost before", "late", "no read", "moved", "stays"]) expect(met[name], name).toBeGreaterThan(50);
  });
  const settle = (ms = 0) => vi.advanceTimersByTimeAsync(ms);
});
