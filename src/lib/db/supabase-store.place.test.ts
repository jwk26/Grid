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
type Args = { p_id: string; p_changes: { time?: number; time_all_day?: boolean }; p_place?: { after: string | null }; p_chunk_ids?: string[] };
const LOST: RpcResult = { data: null, error: { message: "Failed to fetch" }, status: 0 };
const BOOM: RpcResult = { data: null, error: { message: "boom" }, status: 400 };

async function setup(options: { orders?: number[]; offline?: boolean } = {}) {
  const orders = options.orders ?? [0, 1, 2];
  let stored: Chunk[] = [A, B, C].map((id, n) => ({ ...baseEntities.chunk, id, parentId: BIT, time: [25, 27, 31][n], timeAllDay: false, order: orders[n] }));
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
    return { status: "applied", result: null, changes: { chunks: { upserted: stored.filter(({ id }) => written.has(id)).map(row) as never, deleted: [] } } };
  };
  const requests: { name: string; args: Args; commit: () => RpcResult; answer: (result?: RpcResult) => Promise<void> }[] = [];
  const rpc = vi.fn((name: string, args: Args) => new Promise<RpcResult>((resolve) => {
    let mine: RpcResult | undefined;
    const run = () => (mine ??= { data: commit(name, args), error: null, status: 200 });
    requests.push({ name, args, commit: run, answer: async (result) => { resolve(result ?? run()); await vi.advanceTimersByTimeAsync(0); } });
  }));
  const fetchSnapshot = vi.fn(async () => ({
    nodes: [nodeToRow({ ...baseEntities.node, id: NODE }, USER)],
    bits: [bitToRow({ ...baseEntities.bit, id: BIT, parentId: NODE } as never, USER)],
    chunks: stored.map(row), scratch_breakdowns: [], staged_candidates: [],
  }));
  const snapshot = new SnapshotStore({ fetchSnapshot: fetchSnapshot as never, requestTimeoutMs: 1_000 });
  await snapshot.load();
  const reportFailure = vi.fn();
  const reportOffline = vi.fn();
  const store = createSupabaseStore(snapshot, () => ({ rpc }) as unknown as GriddoSupabaseClient, { reportFailure, reportOffline, isOffline: () => options.offline === true });
  return {
    store, rpc, requests, fetchSnapshot, reportFailure, reportOffline,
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

  // Accepted limit: the second shows the order that it was made on until its own answer.
  it("two places, the first refused: its date goes back at once, its place with the answer to the second", async () => {
    const t = await setup();
    const first = t.save(C, 20, null);
    void t.save(B, 24, A);
    expect(await t.shown()).toBe("c20 a25 b24");
    await t.requests[0].answer(BOOM);
    expect(await first).toBeInstanceOf(Error);
    expect(await t.shown()).toBe("c31 a25 b24");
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
