import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { baseEntities } from "@/lib/db/boundary-cases";
import { bitToRow, nodeToRow } from "@/lib/db/row-mapping";
import {
  SnapshotStore,
  UnknownOutcomeError,
  parseSnapshotValue,
  type Envelope,
  type PendingEffect,
  type SnapshotStoreOptions,
} from "@/lib/db/snapshot-store";
import type { Node } from "@/lib/db/schema";

const USER = "00000000-0000-4000-8000-0000000000aa";
const NODE_ID = "00000000-0000-4000-8000-000000000001";
const OTHER_ID = "00000000-0000-4000-8000-000000000002";

const nodeRow = (id: string, extra: Partial<Node> = {}) =>
  nodeToRow({ ...baseEntities.node, id, ...extra }, USER);

const snapshotOf = (rows: Array<ReturnType<typeof nodeRow>>) => ({
  nodes: rows,
  bits: [],
  chunks: [],
  scratch_breakdowns: [],
  staged_candidates: [],
});

const applied = (rows: Array<ReturnType<typeof nodeRow>>, status: Envelope["status"] = "applied"): Envelope => ({
  status,
  result: null,
  changes: { nodes: { upserted: rows, deleted: [] } },
});

const move = (id: string, x: number): PendingEffect => ({ kind: "patch", table: "nodes", id, patch: { x } });

type Deferred<T> = { promise: Promise<T>; resolve: (value: T) => void; reject: (error: unknown) => void };
function deferred<T>(): Deferred<T> {
  let resolve!: (value: T) => void;
  let reject!: (error: unknown) => void;
  const promise = new Promise<T>((res, rej) => {
    resolve = res;
    reject = rej;
  });
  return { promise, resolve, reject };
}

const flush = () => new Promise((resolve) => setTimeout(resolve, 0));

function nodeX(store: SnapshotStore, id = NODE_ID): number | undefined {
  return store.getState().view.nodes.get(id)?.x;
}

async function loaded(
  rows = [nodeRow(NODE_ID, { x: 0, y: 0 }), nodeRow(OTHER_ID, { x: 5, y: 5 })],
  options: Partial<SnapshotStoreOptions> = {},
) {
  const fetchSnapshot = vi.fn(async () => snapshotOf(rows));
  const store = new SnapshotStore({ fetchSnapshot, requestTimeoutMs: 15_000, ...options });
  await store.load();
  return { store, fetchSnapshot };
}

describe("parseSnapshotValue", () => {
  it("maps every table through row-mapping", () => {
    const result = parseSnapshotValue({
      ...snapshotOf([nodeRow(NODE_ID)]),
      bits: [bitToRow({ ...baseEntities.bit, id: OTHER_ID } as never, USER)],
    });
    expect(result.kind).toBe("snapshot");
    if (result.kind !== "snapshot") return;
    expect(result.data.nodes.get(NODE_ID)).toMatchObject({ id: NODE_ID, deadlineAllDay: false });
    expect(result.data.bits.get(OTHER_ID)).toMatchObject({ id: OTHER_ID, parentId: baseEntities.bit.parentId });
  });

  it("reads the Phase 52 `backup` key beside the view, never inside it", () => {
    const backup = { run_started_at: null, last_checked_at: 1, last_file_at: 1, last_result: "written", failure_reason: null, server_now: 2 };
    const withValue = parseSnapshotValue({ ...snapshotOf([nodeRow(NODE_ID)]), backup });
    const withNull = parseSnapshotValue({ ...snapshotOf([nodeRow(NODE_ID)]), backup: null });
    const without = parseSnapshotValue(snapshotOf([nodeRow(NODE_ID)]));
    for (const result of [withValue, withNull, without]) {
      expect(result.kind).toBe("snapshot");
      if (result.kind === "snapshot") expect(Object.keys(result.data)).not.toContain("backup");
    }
    expect(withValue).toMatchObject({ backup: { lastResult: "written", serverNow: 2 } });
    expect(withNull).toMatchObject({ backup: null });
    expect(without).toMatchObject({ backup: undefined });
  });

  it("treats a value that holds a rejection as a rejection, never as an empty account", () => {
    expect(parseSnapshotValue({ rejection: { code: "account_missing" } })).toEqual({
      kind: "rejection",
      code: "account_missing",
    });
  });

  it("refuses a value that is neither", () => {
    expect(() => parseSnapshotValue({ nodes: [] })).toThrow();
    expect(() => parseSnapshotValue(null)).toThrow();
  });
});

describe("SnapshotStore: backup slot", () => {
  const raw = (serverNow: number, extra: Record<string, unknown> = {}) => ({
    run_started_at: null,
    last_checked_at: 1,
    last_file_at: 1,
    last_result: "written",
    failure_reason: null,
    server_now: serverNow,
    ...extra,
  });

  it("is refreshed with every snapshot fetch, and an older fetch never overwrites a later value", async () => {
    const answers = [raw(2000), raw(1000, { last_result: "failed" })];
    const store = new SnapshotStore({
      fetchSnapshot: async () => ({ ...snapshotOf([]), backup: answers.shift() }),
    });
    await store.load();
    expect(store.backup.getState().value?.serverNow).toBe(2000);
    await store.refetch();
    expect(store.backup.getState().value).toMatchObject({ serverNow: 2000, lastResult: "written" });
  });

  it("a snapshot without the key leaves the slot unknown", async () => {
    const { store } = await loaded();
    expect(store.backup.getState().known).toBe(false);
  });

  it("reset clears it, and an answer started before the reset is ignored after it", async () => {
    const store = new SnapshotStore({ fetchSnapshot: async () => ({ ...snapshotOf([]), backup: raw(5) }) });
    await store.load();
    const epoch = store.backup.getEpoch();
    store.reset();
    expect(store.backup.getState()).toMatchObject({ known: false, value: null });
    store.backup.offer({ ...store.backup.getState().value!, serverNow: 9 } as never, epoch);
    expect(store.backup.getState().known).toBe(false);
  });
});

describe("SnapshotStore: base and view", () => {
  it("loads the base and exposes it as the view", async () => {
    const { store } = await loaded();
    expect(store.getState().status).toEqual({ phase: "ready" });
    expect(nodeX(store)).toBe(0);
    expect(store.getState().pending).toEqual([]);
  });

  it("a snapshot rejection puts the store in the rejected phase with no rows", async () => {
    const store = new SnapshotStore({
      fetchSnapshot: async () => ({ rejection: { code: "account_missing" } }),
      requestTimeoutMs: 15_000,
    });
    await store.load();
    expect(store.getState().status).toEqual({ phase: "rejected", code: "account_missing" });
    expect(store.getState().view.nodes.size).toBe(0);
  });

  it("applies upserted and deleted rows of an envelope to the base through row-mapping", async () => {
    const { store } = await loaded();
    const send = vi.fn(async () =>
      ({
        status: "applied",
        result: null,
        changes: {
          nodes: { upserted: [nodeRow(NODE_ID, { x: 3, version: 2 })], deleted: [OTHER_ID] },
          bits: { upserted: [bitToRow({ ...baseEntities.bit, id: "b1" } as never, USER)], deleted: [] },
        },
      }) satisfies Envelope,
    );
    const outcome = await store.write({ effect: move(NODE_ID, 3), send });
    expect(outcome.outcome).toBe("applied");
    const view = store.getState().view;
    expect(view.nodes.get(NODE_ID)).toMatchObject({ x: 3, version: 2 });
    expect(view.nodes.has(OTHER_ID)).toBe(false);
    expect(view.bits.has("b1")).toBe(true);
  });

  it("getState keeps its reference until something changes, and subscribers hear changes", async () => {
    const { store } = await loaded();
    const first = store.getState();
    expect(store.getState()).toBe(first);
    const listener = vi.fn();
    const unsubscribe = store.subscribe(listener);
    const d = deferred<Envelope>();
    const write = store.write({ effect: move(NODE_ID, 1), send: () => d.promise });
    expect(listener).toHaveBeenCalled();
    expect(store.getState()).not.toBe(first);
    d.resolve(applied([nodeRow(NODE_ID, { x: 1, version: 2 })]));
    await write;
    const calls = listener.mock.calls.length;
    unsubscribe();
    store.reset();
    expect(listener.mock.calls.length).toBe(calls);
  });
});

describe("SnapshotStore: the pending-write layer", () => {
  it("a pending write shows at once; the view is base + pending", async () => {
    const { store } = await loaded();
    const d = deferred<Envelope>();
    const write = store.write({ effect: move(NODE_ID, 4), send: () => d.promise });
    expect(nodeX(store)).toBe(4);
    expect(store.getState().pending).toEqual([
      expect.objectContaining({ table: "nodes", recordId: NODE_ID, state: "sent" }),
    ]);
    d.resolve(applied([nodeRow(NODE_ID, { x: 4, version: 2 })]));
    expect((await write).outcome).toBe("applied");
    expect(store.getState().pending).toEqual([]);
    expect(nodeX(store)).toBe(4);
  });

  it("one Node moved twice quickly ends in the second cell and never jumps back", async () => {
    const { store } = await loaded();
    const seen: Array<number | undefined> = [];
    store.subscribe(() => seen.push(nodeX(store)));
    const first = deferred<Envelope>();
    const second = deferred<Envelope>();
    const sendFirst = vi.fn(() => first.promise);
    const sendSecond = vi.fn(() => second.promise);

    const w1 = store.write({ effect: move(NODE_ID, 1), send: sendFirst });
    const w2 = store.write({ effect: move(NODE_ID, 2), send: sendSecond });
    expect(nodeX(store)).toBe(2);
    await flush();
    // writes to one record go out in order: the second waits for the first
    expect(sendFirst).toHaveBeenCalledTimes(1);
    expect(sendSecond).not.toHaveBeenCalled();
    expect(store.getState().pending.map((p) => p.state)).toEqual(["sent", "queued"]);

    first.resolve(applied([nodeRow(NODE_ID, { x: 1, version: 2 })]));
    await w1;
    await flush();
    expect(nodeX(store)).toBe(2);
    expect(sendSecond).toHaveBeenCalledTimes(1);

    second.resolve(applied([nodeRow(NODE_ID, { x: 2, version: 3 })]));
    await w2;
    expect(nodeX(store)).toBe(2);
    expect(store.getState().pending).toEqual([]);
    // the view never showed the old base (0) again, and ended on 2
    expect(seen.filter((x) => x === 0)).toEqual([]);
    expect(seen.at(-1)).toBe(2);
  });

  it("writes to different records are sent without waiting for each other", async () => {
    const { store } = await loaded();
    const a = deferred<Envelope>();
    const b = deferred<Envelope>();
    const sendA = vi.fn(() => a.promise);
    const sendB = vi.fn(() => b.promise);
    const wa = store.write({ effect: move(NODE_ID, 1), send: sendA });
    const wb = store.write({ effect: move(OTHER_ID, 6), send: sendB });
    await flush();
    expect(sendA).toHaveBeenCalledTimes(1);
    expect(sendB).toHaveBeenCalledTimes(1);
    a.resolve(applied([nodeRow(NODE_ID, { x: 1, version: 2 })]));
    b.resolve(applied([nodeRow(OTHER_ID, { x: 6, version: 2 })]));
    await Promise.all([wa, wb]);
  });

  it("a focus refetch during a pending write does not hide it", async () => {
    const { store, fetchSnapshot } = await loaded();
    const d = deferred<Envelope>();
    const write = store.write({ effect: move(NODE_ID, 7), send: () => d.promise });
    expect(await store.refetch()).toBe("applied");
    expect(fetchSnapshot).toHaveBeenCalledTimes(2);
    expect(nodeX(store)).toBe(7);
    expect(store.getState().pending).toHaveLength(1);
    d.resolve(applied([nodeRow(NODE_ID, { x: 7, version: 2 })]));
    await write;
    expect(nodeX(store)).toBe(7);
  });

  it("a refetch sent before a write settled is discarded and sent again", async () => {
    const rows = [nodeRow(NODE_ID, { x: 0 })];
    const stale = deferred<unknown>();
    const fetchSnapshot = vi
      .fn<() => Promise<unknown>>()
      .mockResolvedValueOnce(snapshotOf(rows)) // load
      .mockReturnValueOnce(stale.promise) // refetch A, sent before the write settled
      .mockResolvedValueOnce(snapshotOf([nodeRow(NODE_ID, { x: 1, version: 2 })])); // sent again
    const store = new SnapshotStore({ fetchSnapshot, requestTimeoutMs: 15_000 });
    await store.load();
    const seen: Array<number | undefined> = [];
    store.subscribe(() => seen.push(nodeX(store)));

    const refetch = store.refetch();
    const d = deferred<Envelope>();
    const write = store.write({ effect: move(NODE_ID, 1), send: () => d.promise });
    d.resolve(applied([nodeRow(NODE_ID, { x: 1, version: 2 })]));
    await write; // settles while refetch A is in flight
    stale.resolve(snapshotOf(rows)); // A answers with the older state
    expect(await refetch).toBe("applied");
    expect(fetchSnapshot).toHaveBeenCalledTimes(3);
    expect(nodeX(store)).toBe(1);
    expect(seen.filter((x) => x === 0)).toEqual([]);
  });

  it("a rejected result rolls the view back to the base from the envelope's current rows", async () => {
    const { store } = await loaded();
    const send = async (): Promise<Envelope> => ({
      status: "rejected",
      result: null,
      changes: { nodes: { upserted: [nodeRow(NODE_ID, { x: 0 })], deleted: [] } },
      rejection: { code: "cell_taken" },
    });
    const write = store.write({ effect: move(NODE_ID, 9), send });
    expect(nodeX(store)).toBe(9);
    const outcome = await write;
    expect(outcome.outcome).toBe("rejected");
    expect(outcome.envelope?.rejection).toEqual({ code: "cell_taken" });
    expect(nodeX(store)).toBe(0);
    expect(store.getState().pending).toEqual([]);
  });

  it("an older envelope row never overwrites a newer base row (replies in reverse commit order)", async () => {
    const parent = "00000000-0000-4000-8000-0000000000a1";
    const child = "00000000-0000-4000-8000-0000000000a2";
    const { store } = await loaded([
      nodeRow(parent, { x: 3, y: 3 }),
      nodeRow(child, { parentId: parent, level: 1, x: 0, y: 0 }),
    ]);
    const moveParent = deferred<Envelope>(); // commits first: the child's level 1 -> 0, version 2
    const editChild = deferred<Envelope>(); // commits second: version 3 (level 0)
    const w1 = store.write({ effect: move(parent, 4), send: () => moveParent.promise });
    const w2 = store.write({ effect: { kind: "patch", table: "nodes", id: child, patch: { title: "T" } }, send: () => editChild.promise });
    // the later commit answers first, then the earlier one
    editChild.resolve(applied([nodeRow(child, { parentId: null, level: 0, title: "T", version: 3 })]));
    await w2;
    moveParent.resolve(applied([nodeRow(parent, { x: 4, y: 3, version: 2 }), nodeRow(child, { parentId: null, level: 0, version: 2 })]));
    await w1;
    expect(store.getState().view.nodes.get(child)).toMatchObject({ level: 0, version: 3, title: "T" });
    expect(store.getState().view.nodes.get(parent)).toMatchObject({ x: 4, version: 2 });
  });

  it("applies a row with an equal version", async () => {
    const { store } = await loaded();
    await store.write({
      effect: move(NODE_ID, 2),
      send: async () => applied([nodeRow(NODE_ID, { x: 2, version: 1 })]),
    });
    expect(nodeX(store)).toBe(2);
  });

  it("refetches once after a state-dependent rejection, and not after account_limit or invalid_input", async () => {
    for (const [code, refetches] of [
      ["not_found", 1],
      ["cell_taken", 1],
      ["parent_inactive", 1],
      ["grid_full", 1],
      ["invalid_target", 1],
      ["account_limit", 0],
      ["invalid_input", 0],
    ] as const) {
      const { store, fetchSnapshot } = await loaded();
      const outcome = await store.write({
        effect: move(NODE_ID, 9),
        send: async (): Promise<Envelope> => ({
          status: "rejected",
          result: null,
          changes: { nodes: { upserted: [nodeRow(NODE_ID, { x: 0 })], deleted: [] } },
          rejection: { code },
        }),
      });
      await flush();
      expect(outcome.outcome, code).toBe("rejected");
      expect(fetchSnapshot.mock.calls.length - 1, code).toBe(refetches);
      expect(nodeX(store), code).toBe(0);
    }
  });

  it("not_applied and conflict also roll back; already_applied counts as applied", async () => {
    for (const [status, expected] of [
      ["not_applied", "rejected"],
      ["conflict", "rejected"],
      ["already_applied", "applied"],
    ] as const) {
      const { store } = await loaded();
      const result = await store.write({
        effect: move(NODE_ID, 3),
        send: async () => applied([nodeRow(NODE_ID, { x: expected === "applied" ? 3 : 0 })], status),
      });
      expect(result.outcome, status).toBe(expected);
      expect(nodeX(store), status).toBe(expected === "applied" ? 3 : 0);
    }
  });

  it("a thrown send is an error: rolled back, the base untouched", async () => {
    const { store, fetchSnapshot } = await loaded();
    const outcome = await store.write({
      effect: move(NODE_ID, 8),
      send: async () => {
        throw new Error("boom");
      },
    });
    expect(outcome.outcome).toBe("error");
    expect(outcome.error).toBeInstanceOf(Error);
    expect(nodeX(store)).toBe(0);
    expect(store.getState().pending).toEqual([]);
    expect(fetchSnapshot).toHaveBeenCalledTimes(1);
  });

  it("a later write to the same record is sent after a failed first one", async () => {
    const { store } = await loaded();
    const first = deferred<Envelope>();
    const sendSecond = vi.fn(async () => applied([nodeRow(NODE_ID, { x: 2, version: 2 })]));
    const w1 = store.write({ effect: move(NODE_ID, 1), send: () => first.promise });
    const w2 = store.write({ effect: move(NODE_ID, 2), send: sendSecond });
    await flush();
    expect(sendSecond).not.toHaveBeenCalled();
    first.reject(new Error("network"));
    expect((await w1).outcome).toBe("error");
    expect((await w2).outcome).toBe("applied");
    expect(sendSecond).toHaveBeenCalledTimes(1);
    expect(nodeX(store)).toBe(2);
  });

  it("an answer that arrives after reset does not reach the new base", async () => {
    const { store } = await loaded();
    const d = deferred<Envelope>();
    const write = store.write({ effect: move(NODE_ID, 4), send: () => d.promise });
    store.reset();
    expect(store.getState().status).toEqual({ phase: "empty" });
    d.resolve(applied([nodeRow(NODE_ID, { x: 4, version: 2 })]));
    await write;
    expect(store.getState().view.nodes.size).toBe(0);
  });

  it("a request that ended without an answer is unknown: rolled back, refetched, never resent", async () => {
    const { store, fetchSnapshot } = await loaded();
    const send = vi.fn(async (): Promise<Envelope> => {
      throw new UnknownOutcomeError("no response");
    });
    const outcome = await store.write({ effect: move(NODE_ID, 6), send });
    expect(outcome.outcome).toBe("unknown");
    await flush();
    expect(send).toHaveBeenCalledTimes(1);
    expect(fetchSnapshot).toHaveBeenCalledTimes(2);
    expect(store.getState().pending).toEqual([]);
  });

  describe("unknown outcome", () => {
    beforeEach(() => vi.useFakeTimers());
    afterEach(() => vi.useRealTimers());

    it("a request with no answer within the timeout is unknown: pending dropped, refetch, never resent", async () => {
      const fetchSnapshot = vi
        .fn<() => Promise<unknown>>()
        .mockResolvedValueOnce(snapshotOf([nodeRow(NODE_ID, { x: 0 })]))
        .mockResolvedValueOnce(snapshotOf([nodeRow(NODE_ID, { x: 0 })]));
      const store = new SnapshotStore({ fetchSnapshot, requestTimeoutMs: 15_000 });
      await store.load();
      const send = vi.fn(() => new Promise<Envelope>(() => undefined));
      const write = store.write({ effect: move(NODE_ID, 5), send });
      await vi.advanceTimersByTimeAsync(0);
      expect(nodeX(store)).toBe(5);
      await vi.advanceTimersByTimeAsync(15_000);
      const outcome = await write;
      expect(outcome.outcome).toBe("unknown");
      expect(send).toHaveBeenCalledTimes(1);
      expect(store.getState().pending).toEqual([]);
      await vi.advanceTimersByTimeAsync(0);
      expect(fetchSnapshot).toHaveBeenCalledTimes(2);
      expect(nodeX(store)).toBe(0);
    });

    it("the record's next write waits for the timed-out request itself to end; its late answer causes one refetch", async () => {
      const fetchSnapshot = vi.fn<() => Promise<unknown>>(async () => snapshotOf([nodeRow(NODE_ID, { x: 0 })]));
      const store = new SnapshotStore({ fetchSnapshot, requestTimeoutMs: 15_000 });
      await store.load();
      const first = deferred<Envelope>();
      const sendFirst = vi.fn(() => first.promise);
      const sendSecond = vi.fn(async () => applied([nodeRow(NODE_ID, { x: 2, version: 3 })]));
      const w1 = store.write({ effect: move(NODE_ID, 1), send: sendFirst });
      const w2 = store.write({ effect: move(NODE_ID, 2), send: sendSecond });
      await vi.advanceTimersByTimeAsync(15_000);
      expect((await w1).outcome).toBe("unknown");
      // W1 left the view at the timeout, but its request has not ended: W2 is still held back.
      expect(sendSecond).not.toHaveBeenCalled();
      expect(store.getState().pending.map((p) => p.state)).toEqual(["queued"]);
      const fetchesAtTimeout = fetchSnapshot.mock.calls.length;
      first.resolve(applied([nodeRow(NODE_ID, { x: 1, version: 2 })]));
      await vi.advanceTimersByTimeAsync(0);
      // the late answer is not applied to the base
      expect(store.getState().view.nodes.get(NODE_ID)?.version).not.toBe(2);
      expect(fetchSnapshot.mock.calls.length).toBe(fetchesAtTimeout + 1);
      expect(sendSecond).toHaveBeenCalledTimes(1);
      expect((await w2).outcome).toBe("applied");
    });

    it("the late answer of a timed-out write discards a refetch that started before it", async () => {
      const timeoutFetch = deferred<unknown>();
      const fetchSnapshot = vi
        .fn<() => Promise<unknown>>()
        .mockResolvedValueOnce(snapshotOf([nodeRow(NODE_ID, { x: 0 })])) // load
        .mockReturnValueOnce(timeoutFetch.promise) // the refetch sent at the timeout, may read before the commit
        .mockResolvedValueOnce(snapshotOf([nodeRow(NODE_ID, { x: 1, version: 2 })])); // after the late answer
      const store = new SnapshotStore({ fetchSnapshot, requestTimeoutMs: 15_000 });
      await store.load();
      const first = deferred<Envelope>();
      const w1 = store.write({ effect: move(NODE_ID, 1), send: () => first.promise });
      await vi.advanceTimersByTimeAsync(15_000);
      expect((await w1).outcome).toBe("unknown");
      first.resolve(applied([nodeRow(NODE_ID, { x: 1, version: 2 })])); // the late answer arrives first
      await vi.advanceTimersByTimeAsync(0);
      timeoutFetch.resolve(snapshotOf([nodeRow(NODE_ID, { x: 0 })])); // the old read answers
      await vi.advanceTimersByTimeAsync(0);
      expect(fetchSnapshot).toHaveBeenCalledTimes(3);
      expect(nodeX(store)).toBe(1);
    });

    it("an old request ending after reset starts no fetch", async () => {
      const fetchSnapshot = vi.fn<() => Promise<unknown>>(async () => snapshotOf([nodeRow(NODE_ID)]));
      const store = new SnapshotStore({ fetchSnapshot, requestTimeoutMs: 15_000 });
      await store.load();
      const first = deferred<Envelope>();
      const w1 = store.write({ effect: move(NODE_ID, 1), send: () => first.promise });
      store.reset();
      await vi.advanceTimersByTimeAsync(15_000);
      await w1;
      first.resolve(applied([]));
      await vi.advanceTimersByTimeAsync(0);
      expect(fetchSnapshot).toHaveBeenCalledTimes(1);
      expect(store.getState().status).toEqual({ phase: "empty" });
    });

    it("a store still not ready after the retries is failed, not left loading", async () => {
      let n = 0;
      const fetchSnapshot = vi.fn(async () => {
        // a write settles during every fetch, so each answer is discarded
        const id = `00000000-0000-4000-8000-0000000001${String(n++).padStart(2, "0")}`;
        await store.write({ effect: move(id, 1), send: async () => applied([]) });
        return snapshotOf([nodeRow(NODE_ID)]);
      });
      const store: SnapshotStore = new SnapshotStore({ fetchSnapshot, requestTimeoutMs: 15_000 });
      expect(await store.load()).toBe("failed");
      expect(fetchSnapshot).toHaveBeenCalledTimes(5);
      expect(store.getState().status).toEqual({ phase: "failed" });
    });
  });

  it("a fetch from before reset does not clear the new session's in-flight fetch", async () => {
    const a = deferred<unknown>();
    const b = deferred<unknown>();
    const fetchSnapshot = vi
      .fn<() => Promise<unknown>>()
      .mockReturnValueOnce(a.promise)
      .mockReturnValueOnce(b.promise);
    const store = new SnapshotStore({ fetchSnapshot, requestTimeoutMs: 15_000 });
    void store.load();
    store.reset();
    const second = store.load();
    expect(fetchSnapshot).toHaveBeenCalledTimes(2);
    a.resolve(snapshotOf([nodeRow(OTHER_ID)])); // the old session's answer
    await flush();
    const shared = store.refetch();
    expect(fetchSnapshot).toHaveBeenCalledTimes(2); // joined the in-flight fetch, sent no third
    b.resolve(snapshotOf([nodeRow(NODE_ID)]));
    expect(await second).toBe("applied");
    expect(await shared).toBe("applied");
    expect([...store.getState().view.nodes.keys()]).toEqual([NODE_ID]);
  });

  it("a write queued behind another is never sent after reset", async () => {
    const { store } = await loaded();
    const first = deferred<Envelope>();
    const sendSecond = vi.fn(async () => applied([]));
    const w1 = store.write({ effect: move(NODE_ID, 1), send: () => first.promise });
    const w2 = store.write({ effect: move(NODE_ID, 2), send: sendSecond });
    store.reset();
    first.resolve(applied([]));
    await w1;
    expect((await w2).outcome).toBe("error");
    expect(sendSecond).not.toHaveBeenCalled();
  });
});

describe("SnapshotStore: one write with several pending effects (Task 231)", () => {
  const moves = [move(NODE_ID, 4), move(OTHER_ID, 7)];

  it("shows every effect at once and removes them together at the answer", async () => {
    const { store } = await loaded();
    const d = deferred<Envelope>();
    const write = store.write({ key: "bits:b1", effects: moves, send: () => d.promise });
    expect(nodeX(store)).toBe(4);
    expect(nodeX(store, OTHER_ID)).toBe(7);
    expect(store.getState().pending).toEqual([
      expect.objectContaining({ table: "nodes", recordId: NODE_ID, state: "sent" }),
    ]);
    d.resolve(applied([nodeRow(NODE_ID, { x: 4, version: 2 }), nodeRow(OTHER_ID, { x: 7, version: 2 })]));
    expect((await write).outcome).toBe("applied");
    expect(store.getState().pending).toEqual([]);
    expect(nodeX(store)).toBe(4);
    expect(nodeX(store, OTHER_ID)).toBe(7);
  });

  it("a rejection rolls every effect back to the envelope's rows", async () => {
    const { store } = await loaded();
    const write = store.write({
      key: "bits:b1",
      effects: moves,
      send: async () => ({
        status: "rejected",
        result: null,
        changes: { nodes: { upserted: [nodeRow(NODE_ID, { x: 0 }), nodeRow(OTHER_ID, { x: 5 })], deleted: [] } },
        rejection: { code: "invalid_input" },
      }),
    });
    expect((await write).outcome).toBe("rejected");
    expect(nodeX(store)).toBe(0);
    expect(nodeX(store, OTHER_ID)).toBe(5);
  });

  it("writes on one key go out in order; different keys do not wait", async () => {
    const { store } = await loaded();
    const first = deferred<Envelope>();
    const second = vi.fn(async () => applied([]));
    const other = vi.fn(async () => applied([]));
    void store.write({ key: "bits:b1", effects: moves, send: () => first.promise });
    void store.write({ key: "bits:b1", effects: [move(NODE_ID, 9)], send: second });
    void store.write({ key: "bits:b2", effects: [move(OTHER_ID, 8)], send: other });
    await flush();
    expect(second).not.toHaveBeenCalled();
    expect(other).toHaveBeenCalledTimes(1);
    first.resolve(applied([]));
    await flush();
    expect(second).toHaveBeenCalledTimes(1);
  });

  it("an unknown outcome drops every effect, shows the base until the refetch answers, and never resends", async () => {
    const answer = deferred<unknown>();
    const fetchSnapshot = vi
      .fn<() => Promise<unknown>>()
      .mockResolvedValueOnce(snapshotOf([nodeRow(NODE_ID, { x: 0 }), nodeRow(OTHER_ID, { x: 5 })]))
      .mockReturnValueOnce(answer.promise);
    const store = new SnapshotStore({ fetchSnapshot, requestTimeoutMs: 15_000 });
    await store.load();
    const send = vi.fn(async (): Promise<Envelope> => {
      throw new UnknownOutcomeError("no response");
    });
    const outcome = await store.write({ key: "bits:b1", effects: moves, send });
    expect(outcome.outcome).toBe("unknown");
    expect(nodeX(store)).toBe(0);
    expect(nodeX(store, OTHER_ID)).toBe(5);
    answer.resolve(snapshotOf([nodeRow(NODE_ID, { x: 4 }), nodeRow(OTHER_ID, { x: 7 })]));
    await flush();
    expect(nodeX(store)).toBe(4);
    expect(send).toHaveBeenCalledTimes(1);
  });
});

describe("SnapshotStore: one write on several chains (Task 307)", () => {
  const both = [`nodes:${NODE_ID}`, `nodes:${OTHER_ID}`];
  const moves = [move(NODE_ID, 4), move(OTHER_ID, 7)];

  it("waits for the earlier write on each chain, and the later ones on each wait for it", async () => {
    const { store } = await loaded();
    const [first, second, middle] = [deferred<Envelope>(), deferred<Envelope>(), deferred<Envelope>()];
    const send = vi.fn(() => middle.promise);
    const [after, afterOther] = [vi.fn(async () => applied([])), vi.fn(async () => applied([]))];
    void store.write({ effect: move(NODE_ID, 1), send: () => first.promise });
    void store.write({ effect: move(OTHER_ID, 6), send: () => second.promise });
    void store.write({ key: both, effects: moves, send });
    void store.write({ effect: move(NODE_ID, 8), send: after });
    void store.write({ effect: move(OTHER_ID, 9), send: afterOther });
    expect(store.getState().pending.map((entry) => entry.state)).toEqual(["sent", "sent", "queued", "queued", "queued"]);
    first.resolve(applied([]));
    await flush();
    expect(send).not.toHaveBeenCalled();
    second.reject(new Error("refused"));
    await flush();
    expect(send).toHaveBeenCalledTimes(1);
    expect(after).not.toHaveBeenCalled();
    expect(afterOther).not.toHaveBeenCalled();
    middle.resolve(applied([]));
    await flush();
    expect(after).toHaveBeenCalledTimes(1);
    expect(afterOther).toHaveBeenCalledTimes(1);
  });

  it("two of them that name the same records in the other order do not wait for each other for ever", async () => {
    const { store } = await loaded();
    const send = vi.fn(async () => applied([]));
    const runs = [both, [...both].reverse(), [both[0], both[0]]].map((key) => store.write({ key, effects: moves, send }));
    expect((await Promise.all(runs)).map((run) => run.outcome)).toEqual(["applied", "applied", "applied"]);
    expect(send).toHaveBeenCalledTimes(3);
  });

  it("leaves no chain behind once it has ended", async () => {
    const { store } = await loaded();
    const chains = (store as unknown as { chains: Map<string, unknown> }).chains;
    await store.write({ key: both, effects: moves, send: async () => applied([]) });
    await flush();
    expect(chains.size).toBe(0);
  });

  it("after a reset a waiting one is never sent, and the new session's chains are free", async () => {
    const { store } = await loaded();
    const first = deferred<Envelope>();
    const send = vi.fn(async () => applied([]));
    void store.write({ effect: move(NODE_ID, 1), send: () => first.promise });
    const waiting = store.write({ key: both, effects: moves, send });
    store.reset();
    const fresh = vi.fn(async () => applied([]));
    void store.write({ effect: move(OTHER_ID, 2), send: fresh });
    await flush();
    expect(fresh).toHaveBeenCalledTimes(1);
    first.resolve(applied([]));
    expect((await waiting).outcome).toBe("error");
    expect(send).not.toHaveBeenCalled();
  });
});

describe("SnapshotStore: commands without a pending effect (Task 227)", () => {
  it("applies the envelope's changes to the base and never shows a pending write", async () => {
    const { store } = await loaded();
    const states: number[] = [];
    store.subscribe(() => states.push(store.getState().pending.length));
    const send = vi.fn(async () => applied([nodeRow(NODE_ID, { x: 9, version: 2 })]));
    const outcome = await store.command({ key: `nodes:${NODE_ID}`, send });
    expect(outcome.outcome).toBe("applied");
    expect(nodeX(store)).toBe(9);
    expect(Math.max(0, ...states)).toBe(0);
  });

  it("the view stays at the base until the answer arrives", async () => {
    const { store } = await loaded();
    const answer = deferred<Envelope>();
    const run = store.command({ key: "account", send: () => answer.promise });
    await flush();
    expect(nodeX(store)).toBe(0);
    expect(store.getState().pending).toEqual([]);
    answer.resolve(applied([nodeRow(NODE_ID, { x: 4, version: 2 })]));
    await run;
    expect(nodeX(store)).toBe(4);
  });

  it("a command with the same key is sent after the one before it ended, whatever its outcome", async () => {
    const { store } = await loaded();
    const first = deferred<Envelope>();
    const sendSecond = vi.fn(async () => applied([nodeRow(NODE_ID, { x: 2, version: 3 })]));
    const w1 = store.command({ key: "scratch:s", send: () => first.promise });
    const w2 = store.command({ key: "scratch:s", send: sendSecond });
    await flush();
    expect(sendSecond).not.toHaveBeenCalled();
    first.reject(new Error("boom"));
    expect((await w1).outcome).toBe("error");
    expect((await w2).outcome).toBe("applied");
    expect(sendSecond).toHaveBeenCalledTimes(1);
  });

  it("commands with different keys do not wait for each other", async () => {
    const { store } = await loaded();
    const first = deferred<Envelope>();
    const sendSecond = vi.fn(async () => applied([]));
    void store.command({ key: "a", send: () => first.promise });
    await store.command({ key: "b", send: sendSecond });
    expect(sendSecond).toHaveBeenCalledTimes(1);
  });

  it("a rejection reports rejected with its envelope and refetches after a state-dependent code", async () => {
    const { store, fetchSnapshot } = await loaded();
    const envelope: Envelope = {
      status: "rejected",
      result: null,
      changes: { nodes: { upserted: [nodeRow(NODE_ID, { x: 3, version: 5 })], deleted: [] } },
      rejection: { code: "cell_taken" },
    };
    const outcome = await store.command({ key: "k", send: async () => envelope });
    expect(outcome).toEqual({ outcome: "rejected", envelope });
    await flush();
    expect(fetchSnapshot).toHaveBeenCalledTimes(2);
  });

  it("no answer within the timeout is unknown: refetched once, never resent", async () => {
    vi.useFakeTimers();
    try {
      const fetchSnapshot = vi.fn<() => Promise<unknown>>(async () => snapshotOf([nodeRow(NODE_ID, { x: 0 })]));
      const store = new SnapshotStore({ fetchSnapshot, requestTimeoutMs: 15_000 });
      await store.load();
      const send = vi.fn(() => new Promise<Envelope>(() => undefined));
      const run = store.command({ key: "account", send });
      await vi.advanceTimersByTimeAsync(15_000);
      expect((await run).outcome).toBe("unknown");
      await vi.advanceTimersByTimeAsync(0);
      expect(send).toHaveBeenCalledTimes(1);
      expect(fetchSnapshot).toHaveBeenCalledTimes(2);
    } finally {
      vi.useRealTimers();
    }
  });

  it("an UnknownOutcomeError is unknown and refetches; any other throw is an error without a refetch", async () => {
    const { store, fetchSnapshot } = await loaded();
    const unknown = await store.command({
      key: "k",
      send: async () => {
        throw new UnknownOutcomeError("no response");
      },
    });
    expect(unknown.outcome).toBe("unknown");
    await flush();
    expect(fetchSnapshot).toHaveBeenCalledTimes(2);
    const failed = await store.command({
      key: "k",
      send: async () => {
        throw new Error("boom");
      },
    });
    expect(failed.outcome).toBe("error");
    await flush();
    expect(fetchSnapshot).toHaveBeenCalledTimes(2);
  });

  it("a command queued behind another is never sent after reset, and a late answer misses the new base", async () => {
    const { store } = await loaded();
    const first = deferred<Envelope>();
    const sendSecond = vi.fn(async () => applied([]));
    const w1 = store.command({ key: "k", send: () => first.promise });
    const w2 = store.command({ key: "k", send: sendSecond });
    store.reset();
    first.resolve(applied([nodeRow(NODE_ID, { x: 8, version: 9 })]));
    await w1;
    expect((await w2).outcome).toBe("error");
    expect(sendSecond).not.toHaveBeenCalled();
    expect(store.getState().view.nodes.size).toBe(0);
  });
});

describe("SnapshotStore: a write that waits in the chain has its own timeout (Task 227 review)", () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  async function loadedFake() {
    const fetchSnapshot = vi.fn<() => Promise<unknown>>(async () => snapshotOf([nodeRow(NODE_ID, { x: 0 })]));
    const store = new SnapshotStore({ fetchSnapshot, requestTimeoutMs: 15_000 });
    await store.load();
    return store;
  }

  it("a command behind a request that never ends ends as an unsent error after two timeouts", async () => {
    const store = await loadedFake();
    void store.command({ key: "k", send: () => new Promise<Envelope>(() => undefined) });
    const sendSecond = vi.fn(async () => applied([]));
    const second = store.command({ key: "k", send: sendSecond });
    await vi.advanceTimersByTimeAsync(29_999);
    expect(sendSecond).not.toHaveBeenCalled();
    await vi.advanceTimersByTimeAsync(1);
    const outcome = await second;
    expect(outcome.outcome).toBe("error");
    expect(sendSecond).not.toHaveBeenCalled();
  });

  it("an effect write that timed out in the queue leaves the view and the pending list, and is never sent later", async () => {
    const store = await loadedFake();
    const first = deferred<Envelope>();
    void store.command({ key: `nodes:${NODE_ID}`, send: () => first.promise });
    const sendSecond = vi.fn(async () => applied([nodeRow(NODE_ID, { x: 7, version: 3 })]));
    const second = store.write({ effect: move(NODE_ID, 7), send: sendSecond });
    await vi.advanceTimersByTimeAsync(0);
    expect(nodeX(store)).toBe(7);
    await vi.advanceTimersByTimeAsync(30_000);
    expect((await second).outcome).toBe("error");
    expect(nodeX(store)).toBe(0);
    expect(store.getState().pending).toEqual([]);
    first.resolve(applied([]));
    await vi.advanceTimersByTimeAsync(0);
    expect(sendSecond).not.toHaveBeenCalled();
  });

  it("a queued write that reaches its turn before the timeout is sent as before", async () => {
    const store = await loadedFake();
    const first = deferred<Envelope>();
    void store.command({ key: "k", send: () => first.promise });
    const sendSecond = vi.fn(async () => applied([]));
    const second = store.command({ key: "k", send: sendSecond });
    await vi.advanceTimersByTimeAsync(5_000);
    first.resolve(applied([]));
    expect((await second).outcome).toBe("applied");
    expect(sendSecond).toHaveBeenCalledTimes(1);
  });
});

describe("SnapshotStore: account rejections (Task 235)", () => {
  const rejecting = (code: string) => async (): Promise<Envelope> => ({
    status: "rejected",
    result: null,
    changes: {},
    rejection: { code },
  });

  it("reports account_missing and account_deleting from a snapshot read", async () => {
    for (const code of ["account_missing", "account_deleting"]) {
      const onAccountRejection = vi.fn();
      const store = new SnapshotStore({
        fetchSnapshot: async () => ({ rejection: { code } }),
        requestTimeoutMs: 15_000,
        onAccountRejection,
      });
      await store.load();
      expect(onAccountRejection, code).toHaveBeenCalledExactlyOnceWith(code);
    }
  });

  it("reports them from a write, which is also rolled back", async () => {
    for (const code of ["account_missing", "account_deleting"]) {
      const onAccountRejection = vi.fn();
      const { store } = await loaded(undefined, { onAccountRejection });
      const outcome = await store.write({ effect: move(NODE_ID, 9), send: rejecting(code) });
      expect(outcome.outcome, code).toBe("rejected");
      expect(onAccountRejection, code).toHaveBeenCalledExactlyOnceWith(code);
      expect(nodeX(store), code).toBe(0);
    }
  });

  it("does not report other rejections, and not after a reset", async () => {
    const onAccountRejection = vi.fn();
    const { store } = await loaded(undefined, { onAccountRejection });
    await store.write({ effect: move(NODE_ID, 9), send: rejecting("account_limit") });
    const d = deferred<Envelope>();
    const write = store.write({ effect: move(NODE_ID, 8), send: () => d.promise });
    store.reset();
    d.resolve({ status: "rejected", result: null, changes: {}, rejection: { code: "account_deleting" } });
    await write;
    expect(onAccountRejection).not.toHaveBeenCalled();
  });
});

describe("a write whose request is made from the rows below it", () => {
  const key = `nodes:${NODE_ID}`;
  const write = (store: SnapshotStore, send: () => Promise<Envelope>, needsRows = true, own = key) =>
    store.write({ key: own, effects: [move(NODE_ID, 7)], send, needsRows });
  const lost = () => Promise.reject(new UnknownOutcomeError("lost"));

  it("goes out at once while the rows are right", async () => {
    const { store, fetchSnapshot } = await loaded();
    const send = vi.fn(async () => applied([]));
    void write(store, send);
    expect(send).toHaveBeenCalledTimes(1);
    expect(fetchSnapshot).toHaveBeenCalledTimes(1);
  });

  it("with no write before it, but rows that are behind: it is queued, starts a read and waits for it", async () => {
    const { store, fetchSnapshot } = await loaded();
    fetchSnapshot.mockRejectedValueOnce(new Error("offline"));
    await store.write({ key, effects: [move(NODE_ID, 3)], send: lost });
    await flush();
    const read = deferred<ReturnType<typeof snapshotOf>>();
    fetchSnapshot.mockReturnValueOnce(read.promise);
    const send = vi.fn(async () => applied([]));
    void write(store, send);
    await flush();
    expect(store.getState().pending).toMatchObject([{ state: "queued" }]);
    expect(nodeX(store)).toBe(7);
    expect(send).not.toHaveBeenCalled();
    read.resolve(snapshotOf([nodeRow(NODE_ID, { x: 3, y: 0 })]));
    await flush();
    expect(send).toHaveBeenCalledTimes(1);
  });

  it("an account that was left is not read for it", async () => {
    const { store, fetchSnapshot } = await loaded();
    fetchSnapshot.mockReturnValueOnce(new Promise(() => {}));
    void store.write({ key, effects: [move(NODE_ID, 3)], send: lost });
    await flush();
    const send = vi.fn(async () => applied([]));
    store.reset();
    const settled = write(store, send);
    expect(send).toHaveBeenCalledTimes(1);
    expect((await settled).outcome).toBe("applied");
    expect(fetchSnapshot).toHaveBeenCalledTimes(2);
  });

  it("waits only for its own chains, and only when it asks for it", async () => {
    const { store, fetchSnapshot } = await loaded();
    fetchSnapshot.mockRejectedValue(new Error("offline"));
    await store.write({ key, effects: [move(NODE_ID, 3)], send: lost });
    await flush();
    const send = vi.fn(async () => applied([]));
    void write(store, send, false);
    void write(store, send, true, `nodes:${OTHER_ID}`);
    expect(send).toHaveBeenCalledTimes(2);
  });

  it("waits for the read after a lost write that had its chain beside others", async () => {
    const { store, fetchSnapshot } = await loaded();
    const read = deferred<ReturnType<typeof snapshotOf>>();
    fetchSnapshot.mockReturnValueOnce(read.promise);
    await store.write({ key: [`nodes:${OTHER_ID}`, key], effects: [move(NODE_ID, 3)], send: lost });
    const send = vi.fn(async () => applied([]));
    void write(store, send);
    await flush();
    expect(send).not.toHaveBeenCalled();
    read.resolve(snapshotOf([nodeRow(NODE_ID)]));
    await flush();
    expect(send).toHaveBeenCalledTimes(1);
  });

  it("waits for the read after an answer that left a row out", async () => {
    const { store, fetchSnapshot } = await loaded();
    const answer = deferred<Envelope>();
    void store.write({ key: [key, `nodes:${OTHER_ID}`], effects: [move(OTHER_ID, 3)], send: () => answer.promise });
    const send = vi.fn(async () => applied([]));
    void write(store, send);
    fetchSnapshot.mockResolvedValueOnce(snapshotOf([nodeRow(NODE_ID)]));
    await store.refetch();
    const read = deferred<ReturnType<typeof snapshotOf>>();
    fetchSnapshot.mockReturnValueOnce(read.promise);
    answer.resolve(applied([nodeRow(OTHER_ID)]));
    await flush();
    expect(send).not.toHaveBeenCalled();
    read.resolve(snapshotOf([nodeRow(NODE_ID)]));
    await flush();
    expect(send).toHaveBeenCalledTimes(1);
  });

  it("waits for the read after a refusal that says other rows have changed", async () => {
    const { store, fetchSnapshot } = await loaded();
    const read = deferred<ReturnType<typeof snapshotOf>>();
    fetchSnapshot.mockReturnValueOnce(read.promise);
    await store.write({ key, effects: [move(NODE_ID, 3)], send: async () => ({ status: "rejected", result: null, changes: {}, rejection: { code: "cell_taken" } }) });
    const send = vi.fn(async () => applied([]));
    void write(store, send);
    await flush();
    expect(send).not.toHaveBeenCalled();
    read.resolve(snapshotOf([nodeRow(NODE_ID)]));
    await flush();
    expect(send).toHaveBeenCalledTimes(1);
  });
});

describe("an answer and a row that has gone meanwhile", () => {
  it("does not bring it back, and reads once more", async () => {
    const { store, fetchSnapshot } = await loaded();
    const answer = deferred<Envelope>();
    const settled = store.write({ effect: move(NODE_ID, 2), send: () => answer.promise });
    fetchSnapshot.mockResolvedValue(snapshotOf([nodeRow(OTHER_ID, { x: 5, y: 5 })]));
    await store.refetch();
    fetchSnapshot.mockReturnValueOnce(new Promise(() => {}));
    answer.resolve(applied([nodeRow(NODE_ID, { x: 2 }), nodeRow(OTHER_ID, { x: 6, y: 5 })]));
    expect((await settled).outcome).toBe("applied");
    expect(nodeX(store)).toBeUndefined();
    expect(nodeX(store, OTHER_ID)).toBe(6);
    await flush();
    expect(fetchSnapshot).toHaveBeenCalledTimes(3);
  });

  it("brings one back that was not there as the request went out, as an Undo makes its candidate again, and reads nothing", async () => {
    const { store, fetchSnapshot } = await loaded([nodeRow(OTHER_ID)]);
    const answer = deferred<Envelope>();
    const settled = store.command({ key: "undo", send: () => answer.promise });
    await store.refetch();
    answer.resolve(applied([nodeRow(NODE_ID, { x: 2 })]));
    await settled;
    expect(nodeX(store)).toBe(2);
    await flush();
    expect(fetchSnapshot).toHaveBeenCalledTimes(2);
  });

  it("goes by the rows at the sending, not at the call", async () => {
    const { store, fetchSnapshot } = await loaded();
    const first = deferred<Envelope>();
    void store.write({ effect: move(NODE_ID, 1), send: () => first.promise });
    const settled = store.write({ effect: move(NODE_ID, 2), send: async () => applied([nodeRow(NODE_ID, { x: 2 })]) });
    fetchSnapshot.mockResolvedValue(snapshotOf([]));
    await store.refetch();
    first.resolve(applied([]));
    await settled;
    expect(nodeX(store)).toBe(2);
  });
});
