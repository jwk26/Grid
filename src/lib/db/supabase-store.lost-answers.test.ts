import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { baseEntities } from "@/lib/db/boundary-cases";
import { bitToRow, nodeToRow } from "@/lib/db/row-mapping";
import { SnapshotStore, type Envelope } from "@/lib/db/snapshot-store";
import type { GriddoSupabaseClient } from "@/lib/db/supabase-client";
import { WRITE_FUNCTION, createSupabaseStore } from "@/lib/db/supabase-store";
import { WriteOfflineError, WriteOutcomeUnknownError, WriteRejectedError } from "@/lib/db/write-errors";
import { isReportedFailure } from "@/lib/db/write-failure";
import { useStateSwitchStore, withDevClient } from "@/lib/dev/state-switch";

// Task 338: what became of a restore from the Archive, a permanent delete and Empty Trash whose answer was lost
// (SPEC Write feel, Unknown outcome), and the read after Empty Trash (Phase 69 mi-2). The server here is a list of
// rows: a request changes it or not, apart from whether its answer arrives.

const USER = "00000000-0000-4000-8000-0000000000aa";
const HOME = "00000000-0000-4000-8000-000000000001";
const NODE = "00000000-0000-4000-8000-000000000002";
const BIT = "00000000-0000-4000-8000-000000000003";
const LATER = "00000000-0000-4000-8000-000000000004";

type Times = { deletedAt?: number | null; archivedAt?: number | null };
type Rows = { nodes: Record<string, Times>; bits: Record<string, Times> };
type RpcResult = { data: unknown; error: { message: string } | null; status: number };

const snapshotOf = ({ nodes, bits }: Rows) => ({
  nodes: [{ id: HOME, times: {} }, ...Object.entries(nodes).map(([id, times]) => ({ id, times }))].map(({ id, times }) =>
    nodeToRow({ ...baseEntities.node, id, parentId: id === HOME ? null : HOME, ...times }, USER)),
  bits: Object.entries(bits).map(([id, times]) => bitToRow({ ...baseEntities.bit, id, parentId: HOME, ...times } as never, USER)),
  chunks: [],
  scratch_breakdowns: [],
  staged_candidates: [],
});

const answered = (envelope: Partial<Envelope> = {}): RpcResult => ({
  data: { status: "applied", result: null, changes: {}, ...envelope }, error: null, status: 200,
});
const refused = (code: string) => answered({ status: "rejected", rejection: { code } });
const LOST: RpcResult = { data: null, error: { message: "Failed to fetch" }, status: 0 };
const FAILED: RpcResult = { data: null, error: { message: "boom" }, status: 500 };

const TRASHED: Rows = { nodes: { [NODE]: { deletedAt: 5 } }, bits: { [BIT]: { deletedAt: 6 } } };
const ARCHIVED: Rows = { nodes: { [NODE]: { archivedAt: 7 } }, bits: { [BIT]: { archivedAt: 7 } } };
const without = (rows: Rows, table: keyof Rows, id: string): Rows => ({
  ...rows, [table]: Object.fromEntries(Object.entries(rows[table]).filter(([key]) => key !== id)),
});

async function setup(before: Rows, { isOffline = false, dev = false } = {}) {
  const server = { rows: before, answer: (() => answered()) as (name: string) => RpcResult | Promise<RpcResult> };
  const rpc = vi.fn(async (name: string, args: Record<string, unknown>) => (void args, server.answer(name)));
  const read = vi.fn(async (): Promise<unknown> => snapshotOf(server.rows));
  const snapshot = new SnapshotStore({ fetchSnapshot: read, requestTimeoutMs: 1_000 });
  const raw = () => ({ rpc }) as unknown as GriddoSupabaseClient;
  const store = createSupabaseStore(snapshot, dev ? withDevClient(raw) : raw, { isOffline: () => isOffline });
  await snapshot.load();
  read.mockClear();
  const listed = async () => {
    const { nodes, bits } = await store.getTrashedItems();
    return [...nodes, ...bits].map((item) => item.id);
  };
  return { server, rpc, read, snapshot, store, listed };
}
type Setup = Awaited<ReturnType<typeof setup>>;

const tick = () => vi.advanceTimersByTimeAsync(0);
/** How the call ended so far: undefined while it is open. */
function follow(run: Promise<unknown>) {
  const end: { value?: unknown; error?: unknown; done: boolean } = { done: false };
  void run.then((value) => Object.assign(end, { value, done: true }), (error: unknown) => Object.assign(end, { error, done: true }));
  return end;
}
function deferred<T>() {
  let resolve!: (value: T) => void;
  const promise = new Promise<T>((r) => (resolve = r));
  return { promise, resolve };
}
const keptOf = (end: { error?: unknown }) => {
  expect(end.error).toBeInstanceOf(WriteOutcomeUnknownError);
  // The screen has its own sentence, so the store does not mark it as told.
  expect(isReportedFailure(end.error)).toBe(false);
  return (end.error as WriteOutcomeUnknownError).kept;
};

const CASES = [
  { method: "unarchiveNode", run: (t: Setup) => t.store.unarchiveNode(NODE), before: ARCHIVED, done: { ...ARCHIVED, nodes: { [NODE]: {} } } },
  { method: "unarchiveBit", run: (t: Setup) => t.store.unarchiveBit(BIT), before: ARCHIVED, done: { ...ARCHIVED, bits: { [BIT]: {} } } },
  { method: "hardDeleteNode", run: (t: Setup) => t.store.hardDeleteNode(NODE), before: TRASHED, done: without(TRASHED, "nodes", NODE) },
  { method: "hardDeleteBit", run: (t: Setup) => t.store.hardDeleteBit(BIT), before: TRASHED, done: without(TRASHED, "bits", BIT) },
  { method: "emptyTrash", run: (t: Setup) => t.store.emptyTrash(), before: TRASHED, done: { nodes: {}, bits: {} } },
] as const;

beforeEach(() => vi.useFakeTimers());
afterEach(() => {
  vi.useRealTimers();
  useStateSwitchStore.getState().reset();
});

describe.each(CASES)("$method: what became of it", ({ method, run, before, done }) => {
  const sentOnce = (t: Setup) => expect(t.rpc.mock.calls.map(([name]) => name)).toEqual([WRITE_FUNCTION[method]]);

  it("answered: it resolves", async () => {
    const t = await setup(before);
    const end = follow(run(t));
    await tick();
    expect(end).toMatchObject({ done: true });
    expect(end.error).toBeUndefined();
    sentOnce(t);
  });

  it("refused, or failed: that error, and no verdict", async () => {
    for (const [answer, type] of [[refused("account_deleting"), WriteRejectedError], [refused("invalid_target"), WriteRejectedError], [FAILED, Error]] as const) {
      const t = await setup(before);
      t.server.answer = () => answer;
      const end = follow(run(t));
      await tick();
      expect(end.error).toBeInstanceOf(type);
      expect(end.error).not.toBeInstanceOf(WriteOutcomeUnknownError);
      sentOnce(t);
    }
  });

  it.each([["done", true], ["not done", false]] as const)("its answer lost, %s: kept %s, once the read has ended", async (_name, kept) => {
    const t = await setup(before);
    t.server.answer = () => {
      if (kept) t.server.rows = done;
      return LOST;
    };
    const gate = deferred<void>();
    t.read.mockImplementation(() => gate.promise.then(() => snapshotOf(t.server.rows)));
    const end = follow(run(t));
    await vi.advanceTimersByTimeAsync(500);
    expect(end.done).toBe(false);
    gate.resolve();
    await tick();
    expect(keptOf(end)).toBe(kept);
    sentOnce(t);
    expect(t.read).toHaveBeenCalledTimes(1);
  });

  it("its answer lost and the read failed: not known", async () => {
    const t = await setup(before);
    t.server.answer = () => LOST;
    t.read.mockRejectedValue(new Error("offline"));
    const end = follow(run(t));
    await tick();
    expect(keptOf(end)).toBeNull();
    sentOnce(t);
  });

  it("the read answered while the request was open: not known", async () => {
    const t = await setup(before);
    t.server.answer = () => new Promise(() => undefined);
    const end = follow(run(t));
    await vi.advanceTimersByTimeAsync(1_000);
    expect(keptOf(end)).toBeNull();
    sentOnce(t);
  });

  it("offline: not sent", async () => {
    const t = await setup(before, { isOffline: true });
    const end = follow(run(t));
    await tick();
    expect(end.error).toBeInstanceOf(WriteOfflineError);
    expect(t.rpc).not.toHaveBeenCalled();
    expect(t.read).not.toHaveBeenCalled();
  });

  it("the account left before the answer, or during the read after a lost one: told to nobody", async () => {
    for (const answer of [answered(), refused("not_found"), LOST]) {
      const t = await setup(before);
      const sent = deferred<RpcResult>();
      t.server.answer = () => sent.promise;
      const end = follow(run(t));
      await tick();
      t.snapshot.reset();
      sent.resolve(answer);
      await tick();
      expect(isReportedFailure(end.error)).toBe(true);
      expect(t.read).not.toHaveBeenCalled();
    }
    const t = await setup(before);
    t.server.answer = () => LOST;
    const gate = deferred<unknown>();
    t.read.mockImplementation(() => gate.promise);
    const end = follow(run(t));
    await tick();
    expect(end.done).toBe(false);
    t.snapshot.reset();
    gate.resolve(snapshotOf(done));
    await tick();
    expect(isReportedFailure(end.error)).toBe(true);
  });

  it.each([["unknown-after-commit", true], ["unknown-before-send", false]] as const)("the development switch forces %s: kept %s", async (outcome, kept) => {
    const t = await setup(before, { dev: true });
    t.server.answer = () => {
      t.server.rows = done;
      return answered();
    };
    useStateSwitchStore.getState().queueInjection({ method, outcome, delayMs: 0, count: 1 });
    const end = follow(run(t));
    await tick();
    expect(keptOf(end)).toBe(kept);
    expect(t.rpc).toHaveBeenCalledTimes(kept ? 1 : 0);
  });
});

describe("a lost answer, judged by the item itself", () => {
  const verdict = async (before: Rows, after: Rows, run: (t: Setup) => Promise<unknown>) => {
    const t = await setup(before);
    t.server.answer = () => LOST;
    t.server.rows = after;
    const end = follow(run(t));
    await tick();
    return keptOf(end);
  };

  it.each([
    ["live", {}, true],
    ["still in the Archive", { archivedAt: 7 }, false],
    ["out of the Archive but in Trash", { deletedAt: 9 }, false],
    ["in the Archive and in Trash", { archivedAt: 7, deletedAt: 9 }, false],
    ["gone", null, false],
  ] as const)("a restore from the Archive, the item %s", async (_name, now, kept) => {
    const after: Rows = now ? { nodes: { [NODE]: now }, bits: { [BIT]: now } } : { nodes: {}, bits: {} };
    expect(await verdict(ARCHIVED, after, (t) => t.store.unarchiveNode(NODE))).toBe(kept);
    expect(await verdict(ARCHIVED, after, (t) => t.store.unarchiveBit(BIT))).toBe(kept);
  });

  it("a delete of something restored in another tab: not done", async () => {
    const after: Rows = { nodes: { [NODE]: {} }, bits: { [BIT]: {} } };
    expect(await verdict(TRASHED, after, (t) => t.store.hardDeleteNode(NODE))).toBe(false);
    expect(await verdict(TRASHED, after, (t) => t.store.hardDeleteBit(BIT))).toBe(false);
  });

  it.each([
    ["nothing left", { nodes: {}, bits: {} }, true],
    ["a project left", { nodes: { [NODE]: { deletedAt: 5 } }, bits: {} }, false],
    ["a task left", { nodes: {}, bits: { [BIT]: { deletedAt: 6 } } }, false],
    ["something trashed after the press", { nodes: { [LATER]: { deletedAt: 9 } }, bits: {} }, true],
    ["one restored in another tab", { nodes: { [NODE]: {} }, bits: {} }, true],
    ["one restored and trashed again", { nodes: { [NODE]: { deletedAt: 9 } }, bits: {} }, true],
    ["one restored, the other left", { nodes: { [NODE]: {} }, bits: { [BIT]: { deletedAt: 6 } } }, false],
  ] as [string, Rows, boolean][])("Empty Trash, %s", async (_name, after, kept) => {
    expect(await verdict(TRASHED, after, (t) => t.store.emptyTrash())).toBe(kept);
  });

  it("Empty Trash asks for what was in Trash at the press, not when its turn came", async () => {
    const t = await setup({ nodes: { [NODE]: { deletedAt: 5 }, [LATER]: {} }, bits: {} });
    const cleanup = deferred<RpcResult>();
    t.server.answer = (name) => (name === "cleanup_expired_trash" ? cleanup.promise : LOST);
    const before = follow(t.store.cleanupExpiredTrash());
    const end = follow(t.store.emptyTrash());
    await tick();
    expect(t.rpc).toHaveBeenCalledTimes(1);
    // Trashed after the press, while the cleanup still holds the queue.
    const [, later] = snapshotOf({ nodes: { [LATER]: { deletedAt: 8 } }, bits: {} }).nodes;
    t.server.rows = { nodes: { [LATER]: { deletedAt: 8 } }, bits: {} };
    cleanup.resolve(answered({ changes: { nodes: { upserted: [later as never], deleted: [] } } }));
    await tick();
    expect(before.done).toBe(true);
    expect(t.rpc.mock.calls.map(([name]) => name)).toEqual(["cleanup_expired_trash", "empty_trash"]);
    expect(keptOf(end)).toBe(true);
  });
});

describe("Empty Trash reads the account again after its answer", () => {
  it("a Trash that another tab has emptied is empty here too, before the call resolves", async () => {
    const t = await setup(TRASHED);
    t.server.rows = { nodes: {}, bits: {} };
    const gate = deferred<void>();
    t.read.mockImplementation(() => gate.promise.then(() => snapshotOf(t.server.rows)));
    const end = follow(t.store.emptyTrash());
    await vi.advanceTimersByTimeAsync(500);
    expect(t.read).toHaveBeenCalledTimes(1);
    expect(end.done).toBe(false);
    expect(await t.listed()).toEqual([NODE, BIT]);
    gate.resolve();
    await tick();
    expect(end).toMatchObject({ done: true, value: { status: "deleted" } });
    expect(await t.listed()).toEqual([]);
    expect(t.rpc).toHaveBeenCalledTimes(1);
  });

  it("also when the answer deleted something, and then what it deleted is gone at once", async () => {
    const t = await setup(TRASHED);
    t.server.answer = () => answered({ changes: { nodes: { upserted: [], deleted: [NODE] } } });
    t.server.rows = { nodes: {}, bits: {} };
    const gate = deferred<void>();
    t.read.mockImplementation(() => gate.promise.then(() => snapshotOf(t.server.rows)));
    const end = follow(t.store.emptyTrash());
    await tick();
    expect(await t.listed()).toEqual([BIT]);
    expect(end.done).toBe(false);
    gate.resolve();
    await tick();
    expect(end.done).toBe(true);
    expect(await t.listed()).toEqual([]);
  });

  it("a read that began before the answer does not count: its old rows are dropped, and it is sent again", async () => {
    const t = await setup(TRASHED);
    const old = deferred<unknown>();
    t.read.mockImplementationOnce(() => old.promise);
    void t.snapshot.refetch();
    t.server.rows = { nodes: {}, bits: {} };
    const end = follow(t.store.emptyTrash());
    await tick();
    expect(end.done).toBe(false);
    old.resolve(snapshotOf(TRASHED));
    await tick();
    expect(end.done).toBe(true);
    expect(t.read).toHaveBeenCalledTimes(2);
    expect(await t.listed()).toEqual([]);
  });

  it("another write that ends during the read makes it read once more", async () => {
    const t = await setup(TRASHED);
    t.server.rows = { nodes: {}, bits: {} };
    const first = deferred<unknown>();
    t.read.mockImplementationOnce(() => first.promise);
    const end = follow(t.store.emptyTrash());
    await tick();
    await t.store.updateNode(HOME, { title: "Renamed" });
    first.resolve(snapshotOf(TRASHED));
    await tick();
    expect(end).toMatchObject({ done: true, value: { status: "deleted" } });
    expect(t.read).toHaveBeenCalledTimes(2);
    expect(await t.listed()).toEqual([]);
  });

  it("a read that fails leaves the answer as it is", async () => {
    const t = await setup(TRASHED);
    t.read.mockRejectedValue(new Error("offline"));
    const end = follow(t.store.emptyTrash());
    await tick();
    expect(t.read).toHaveBeenCalledTimes(1);
    expect(end).toMatchObject({ done: true, value: { status: "deleted" } });
  });

  it("the account left during that read: told to nobody", async () => {
    const t = await setup(TRASHED);
    const gate = deferred<unknown>();
    t.read.mockImplementation(() => gate.promise);
    const end = follow(t.store.emptyTrash());
    await tick();
    t.snapshot.reset();
    gate.resolve(snapshotOf(TRASHED));
    await tick();
    expect(isReportedFailure(end.error)).toBe(true);
  });

  it("no read after a refusal or an error", async () => {
    for (const answer of [refused("account_missing"), refused("account_deleting"), FAILED]) {
      const t = await setup(TRASHED);
      t.server.answer = () => answer;
      const end = follow(t.store.emptyTrash());
      await tick();
      expect(end.error).toBeInstanceOf(Error);
      expect(t.read).not.toHaveBeenCalled();
    }
  });
});
