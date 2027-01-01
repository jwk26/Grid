import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { baseEntities } from "@/lib/db/boundary-cases";
import { bitToRow, chunkToRow, nodeToRow } from "@/lib/db/row-mapping";
import { SnapshotStore, type Envelope } from "@/lib/db/snapshot-store";
import type { GriddoSupabaseClient } from "@/lib/db/supabase-client";
import {
  WRITE_FUNCTION,
  createSupabaseStore,
} from "@/lib/db/supabase-store";
import {
  DeadlineConflictError,
  WriteOfflineError,
  WriteOutcomeUnknownError,
  WriteRejectedError,
} from "@/lib/db/write-errors";
import { isReportedFailure } from "@/lib/db/write-failure";

// The ordinary writes of the Supabase store against a fake client (Task 227 Stage 2): the request
// each method sends, how an answer reaches the caller, and the unknown outcome. The real
// functions are covered by supabase/tests/supabase-store.db.test.ts.

const USER = "00000000-0000-4000-8000-0000000000aa";
const NODE = "00000000-0000-4000-8000-000000000001";
const BIT = "00000000-0000-4000-8000-000000000002";
const CHUNK = "00000000-0000-4000-8000-000000000003";

type RpcResult = { data: unknown; error: { message: string } | null; status: number };
const ok = (envelope: Envelope): RpcResult => ({ data: envelope, error: null, status: 200 });
const applied = (changes: Envelope["changes"] = {}, result: unknown = null): Envelope => ({
  status: "applied",
  result,
  changes,
});
const rejected = (code: string, table?: string): Envelope => ({
  status: "rejected",
  result: null,
  changes: {},
  rejection: { code, ...(table ? { table } : {}) },
});

function setup(answer: (name: string, args: Record<string, unknown>) => Promise<RpcResult> | RpcResult) {
  const rpc = vi.fn((name: string, args: Record<string, unknown>) => Promise.resolve(answer(name, args)));
  const client = { rpc } as unknown as GriddoSupabaseClient;
  const fetchSnapshot = vi.fn(async () => ({
    nodes: [nodeToRow({ ...baseEntities.node, id: NODE }, USER)],
    bits: [bitToRow({ ...baseEntities.bit, id: BIT, parentId: NODE } as never, USER)],
    chunks: [chunkToRow({ ...baseEntities.chunk, id: CHUNK, parentId: BIT }, USER)],
    scratch_breakdowns: [],
    staged_candidates: [],
  }));
  const snapshot = new SnapshotStore({ fetchSnapshot, requestTimeoutMs: 1_000 });
  return { rpc, store: createSupabaseStore(snapshot, () => client), snapshot, fetchSnapshot };
}

describe("ordinary writes: the request each method sends", () => {
  it("creates with a client id and only the keys the function takes", async () => {
    const { rpc, store } = setup((name, args) =>
      ok(
        applied({
          nodes: { upserted: [nodeToRow({ ...baseEntities.node, id: args.p_id as string }, USER)], deleted: [] },
        }),
      ),
    );
    const created = await store.createNode({
      title: "N",
      color: "hsl(210, 80%, 55%)",
      icon: "Folder",
      deadline: null,
      deadlineAllDay: false,
      parentId: null,
      level: 0,
      x: 1,
      y: 2,
    });
    expect(rpc).toHaveBeenCalledTimes(1);
    const [name, args] = rpc.mock.calls[0];
    expect(name).toBe("create_node");
    expect(created.id).toBe(args.p_id);
    expect(args.p_id).toMatch(/^[0-9a-f-]{36}$/);
    expect(args.p_values).toEqual({
      title: "N",
      color: "hsl(210, 80%, 55%)",
      icon: "Folder",
      deadline: null,
      deadline_all_day: false,
      parent_id: null,
      x: 1,
      y: 2,
    });
  });

  it("restore, unarchive, promotion and the lifecycle writes send only the id", async () => {
    const { rpc, store } = setup(() =>
      ok(
        applied(
          {
            nodes: { upserted: [nodeToRow({ ...baseEntities.node, id: NODE }, USER)], deleted: [] },
          },
          { id: NODE },
        ),
      ),
    );
    await store.restoreNode(NODE);
    await store.unarchiveNode(NODE);
    await store.restoreBit(BIT);
    await store.unarchiveBit(BIT);
    await store.promoteBitToNode(BIT);
    await store.softDeleteNode(NODE);
    await store.archiveBit(BIT);
    const sent = rpc.mock.calls.map(([name, args]) => [name, args]);
    expect(sent).toEqual([
      ["restore_node", { p_id: NODE }],
      ["unarchive_node", { p_id: NODE }],
      ["restore_bit", { p_id: BIT }],
      ["unarchive_bit", { p_id: BIT }],
      ["promote_bit_to_node", { p_id: BIT }],
      ["soft_delete_node", { p_id: NODE }],
      ["archive_bit", { p_id: BIT }],
    ]);
  });

  it("the parent extension is one request with p_extend_parent", async () => {
    const { rpc, store } = setup(() => ok(applied()));
    await store.updateBit(BIT, { deadline: 5 }, { extendParent: true });
    await store.updateChunk(CHUNK, { time: 5 }, { extendParent: true });
    await store.updateBit(BIT, { title: "T" });
    expect(rpc.mock.calls).toEqual([
      ["update_bit", { p_id: BIT, p_changes: { deadline: 5 }, p_extend_parent: true }],
      ["update_chunk", { p_id: CHUNK, p_changes: { time: 5 }, p_extend_parent: true }],
      ["update_bit", { p_id: BIT, p_changes: { title: "T" }, p_extend_parent: false }],
    ]);
  });

  it("each way to ask about the parent's deadline is one argument, left out when it is not given", async () => {
    const { rpc, store } = setup((name, args) => {
      const isNode = name === "create_node";
      const row = isNode
        ? nodeToRow({ ...baseEntities.node, id: args.p_id as string }, USER)
        : bitToRow({ ...baseEntities.bit, id: args.p_id as string } as never, USER);
      return ok(name.startsWith("create") ? applied({ [isNode ? "nodes" : "bits"]: { upserted: [row], deleted: [] } }) : applied());
    });
    const node = { title: "N", color: "hsl(1, 1%, 1%)", icon: "Folder", deadline: 5, deadlineAllDay: false, parentId: NODE, level: 1, x: 0, y: 0 };
    const bit = { title: "B", description: "", icon: "Box", priority: null, deadline: 5, deadlineAllDay: false, parentId: NODE, x: 1, y: 0 };
    // The arguments beside the item itself, exactly: a key with `undefined` would show here.
    const beside = async (run: () => Promise<unknown>) => {
      rpc.mockClear();
      await run();
      expect(rpc).toHaveBeenCalledTimes(1);
      const sent = Object.entries(rpc.mock.calls[0][1]);
      return Object.fromEntries(sent.filter(([key]) => !["p_id", "p_values", "p_changes"].includes(key)));
    };
    for (const create of [
      (o?: object) => store.createNode(node, o),
      (o?: object) => store.createBit(bit, o),
    ]) {
      expect(await beside(() => create())).toStrictEqual({});
      expect(await beside(() => create({ id: BIT, report: false, language: "ko" }))).toStrictEqual({});
      expect(await beside(() => create({ extendParent: false }))).toStrictEqual({ p_extend_parent: false });
      expect(await beside(() => create({ extendParent: true }))).toStrictEqual({ p_extend_parent: true });
    }
    const edit = (o?: Parameters<typeof store.updateNode>[2]) => beside(() => store.updateNode(NODE, { deadline: 5 }, o));
    expect(await edit()).toStrictEqual({});
    expect(await edit({ report: false })).toStrictEqual({});
    expect(await edit({ parentDeadline: "refuse" })).toStrictEqual({ p_extend_parent: false });
    expect(await edit({ parentDeadline: "extend" })).toStrictEqual({ p_extend_parent: true });
    // A Bit's update has always sent it.
    expect(await beside(() => store.updateBit(BIT, { deadline: 5 }, { report: false }))).toStrictEqual({ p_extend_parent: false });
    expect(await beside(() => store.updateBit(BIT, { deadline: 5 }, { extendParent: true }))).toStrictEqual({ p_extend_parent: true });
  });

  it("Empty Trash and the Chunk reorder are one request each", async () => {
    const { rpc, store } = setup(() => ok(applied()));
    await expect(store.emptyTrash()).resolves.toEqual({ status: "deleted" });
    await store.reorderChunks(BIT, ["c2", "c1"]);
    expect(rpc.mock.calls).toEqual([
      ["empty_trash", {}],
      ["reorder_chunks", { p_bit_id: BIT, p_chunk_ids: ["c2", "c1"] }],
    ]);
  });

  it("setFavorite is one request, takes a null position, and its changes reach the snapshot", async () => {
    const { rpc, store } = setup((_name, args) =>
      ok(
        applied({
          nodes: {
            upserted: [nodeToRow({ ...baseEntities.node, id: NODE, version: 2, favoriteOrder: args.p_position as number | null }, USER)],
            deleted: [],
          },
        }),
      ),
    );
    await store.setFavorite(NODE, 0);
    expect(await store.getNode(NODE)).toMatchObject({ favoriteOrder: 0, version: 2 });
    await store.setFavorite(NODE, null);
    expect(rpc.mock.calls).toEqual([
      ["set_favorite", { p_node_id: NODE, p_position: 0 }],
      ["set_favorite", { p_node_id: NODE, p_position: null }],
    ]);
  });

  it("setFavorite sends nothing for a negative, fractional or non-numeric position", async () => {
    const { rpc, store } = setup(() => ok(applied()));
    for (const bad of [-1, 1.5, Number.NaN, "1" as unknown as number]) {
      await expect(store.setFavorite(NODE, bad)).rejects.toThrow();
    }
    expect(rpc).not.toHaveBeenCalled();
  });

  it("setFavorite throws the rejection the function answers with", async () => {
    const { store } = setup(() => ok(rejected("invalid_target")));
    await expect(store.setFavorite(NODE, 0)).rejects.toBeInstanceOf(WriteRejectedError);
  });

  it("a Chunk's order changes only through reorderChunks", async () => {
    const { rpc, store } = setup(() => ok(applied()));
    await expect(store.updateChunk(CHUNK, { order: 3 })).rejects.toThrow(/reorderChunks/);
    expect(rpc).not.toHaveBeenCalled();
  });

  it("a write that fails client validation sends nothing", async () => {
    const { rpc, store } = setup(() => ok(applied()));
    await expect(store.updateBit(BIT, { title: "" })).rejects.toThrow();
    expect(rpc).not.toHaveBeenCalled();
  });
});

describe("ordinary writes: how an answer reaches the caller", () => {
  it("applies the envelope's changes to the snapshot base", async () => {
    const { store, snapshot } = setup(() =>
      ok(applied({ bits: { upserted: [bitToRow({ ...baseEntities.bit, id: BIT, parentId: NODE, title: "Server" } as never, USER)], deleted: [] } })),
    );
    await snapshot.load();
    await store.updateBit(BIT, { title: "Server" });
    expect(snapshot.getState().view.bits.get(BIT)?.title).toBe("Server");
  });

  it("restore into a full Grid fails with the message GRID_FULL that the Trash list matches", async () => {
    const { store } = setup(() => ok(rejected("grid_full")));
    await expect(store.restoreNode(NODE)).rejects.toMatchObject({ name: "WriteRejectedError", message: "GRID_FULL" });
    await expect(store.restoreBit(BIT)).rejects.toMatchObject({ message: "GRID_FULL" });
  });

  it("a missing row is `<Label> not found: <id>`", async () => {
    const { store } = setup(() => ok(rejected("not_found")));
    await expect(store.hardDeleteNode(NODE)).rejects.toThrow(`Node not found: ${NODE}`);
    await expect(store.softDeleteBit(BIT)).rejects.toThrow(`Bit not found: ${BIT}`);
  });

  it("a Bit past its parent's deadline is a DeadlineConflictError, as on Dexie", async () => {
    const { store } = setup(() => ok(rejected("deadline_exceeds_parent", "nodes")));
    const error = await store.updateBit(BIT, { deadline: 9 }).catch((e: unknown) => e);
    expect(error).toBeInstanceOf(DeadlineConflictError);
    expect((error as DeadlineConflictError).conflictingIds).toEqual([BIT]);
  });

  it("a Chunk past its Bit's or Node's deadline carries the Dexie message", async () => {
    const bitSide = setup(() => ok(rejected("deadline_exceeds_parent", "bits")));
    await expect(bitSide.store.updateChunk(CHUNK, { time: 9 })).rejects.toThrow("Chunk time cannot exceed parent bit deadline");
    const nodeSide = setup(() => ok(rejected("deadline_exceeds_parent", "nodes")));
    await expect(nodeSide.store.updateChunk(CHUNK, { time: 9 }, { extendParent: true })).rejects.toThrow(
      "Chunk time cannot exceed parent node deadline",
    );
  });

  it("any other rule code is a WriteRejectedError carrying the rejection", async () => {
    const { store } = setup(() => ok({ ...rejected("account_limit", "nodes"), rejection: { code: "account_limit", table: "nodes", limit: 300 } }));
    const error = await store
      .createNode({ title: "N", color: "hsl(1, 1%, 1%)", icon: "Folder", deadline: null, deadlineAllDay: false, parentId: null, level: 0, x: 0, y: 0 })
      .catch((e: unknown) => e);
    expect(error).toBeInstanceOf(WriteRejectedError);
    expect((error as WriteRejectedError).rejection).toEqual({ code: "account_limit", table: "nodes", limit: 300 });
  });

  it("an API error is a failed write, sent once, with no refetch", async () => {
    const { rpc, store, fetchSnapshot } = setup(() => ({ data: null, error: { message: "boom" }, status: 500 }));
    await expect(store.softDeleteNode(NODE)).rejects.toThrow(/boom/);
    expect(rpc).toHaveBeenCalledTimes(1);
    expect(fetchSnapshot).not.toHaveBeenCalled();
  });
});

describe("ordinary writes: an unknown outcome", () => {
  afterEach(() => vi.useRealTimers());

  it("a request that got no response is an unknown outcome: thrown, never resent, snapshot refetched", async () => {
    const { rpc, store, fetchSnapshot } = setup(() => ({ data: null, error: { message: "Failed to fetch" }, status: 0 }));
    await expect(store.hardDeleteBit(BIT)).rejects.toBeInstanceOf(WriteOutcomeUnknownError);
    await vi.waitFor(() => expect(fetchSnapshot).toHaveBeenCalledTimes(1));
    expect(rpc).toHaveBeenCalledTimes(1);
  });

  it("no answer within the timeout is an unknown outcome", async () => {
    vi.useFakeTimers();
    const { rpc, store } = setup(() => new Promise<RpcResult>(() => undefined));
    const run = store.emptyTrash().catch((e: unknown) => e);
    await vi.advanceTimersByTimeAsync(1_000);
    expect(await run).toBeInstanceOf(WriteOutcomeUnknownError);
    expect(rpc).toHaveBeenCalledTimes(1);
  });
});

// Task 286: a restore with no answer waits for the refetch, as the writes shown at once do, and says
// whether the item came back. Judged from the base row; never resent.
describe("promotion: an unknown outcome says whether the Bit became a Node", () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  it.each([
    ["gone", true],
    ["still there", false],
    ["unread", null],
  ] as const)("the Bit %s: kept %s", async (state, kept) => {
    const rows = (bits: boolean) => ({
      nodes: [nodeToRow({ ...baseEntities.node, id: NODE }, USER)],
      bits: bits ? [bitToRow({ ...baseEntities.bit, id: BIT, parentId: NODE } as never, USER)] : [],
      chunks: [],
      scratch_breakdowns: [],
      staged_candidates: [],
    });
    const t = setup(() => ({ data: null, error: { message: "Failed to fetch" }, status: 0 }));
    t.fetchSnapshot.mockImplementation(async () => rows(true) as never);
    await t.snapshot.load();
    if (state === "unread") t.fetchSnapshot.mockRejectedValue(new Error("offline"));
    else t.fetchSnapshot.mockImplementation(async () => rows(state === "still there") as never);

    const settled = t.store.promoteBitToNode(BIT).then(() => null, (e: unknown) => e);
    await vi.advanceTimersByTimeAsync(0);
    const error = await settled;
    expect((error as WriteOutcomeUnknownError).kept).toBe(kept);
    expect(isReportedFailure(error)).toBe(false);
    expect(t.rpc).toHaveBeenCalledTimes(1);
  });
});

describe("a step's delete: an unknown outcome says whether the step is gone", () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  const rows = (isThere: boolean) => ({
    nodes: [nodeToRow({ ...baseEntities.node, id: NODE }, USER)],
    bits: [bitToRow({ ...baseEntities.bit, id: BIT, parentId: NODE } as never, USER)],
    chunks: isThere ? [chunkToRow({ ...baseEntities.chunk, id: CHUNK, parentId: BIT }, USER)] : [],
    scratch_breakdowns: [],
    staged_candidates: [],
  });
  const lost: RpcResult = { data: null, error: { message: "Failed to fetch" }, status: 0 };
  const start = async (answer: () => Promise<RpcResult> | RpcResult) => {
    const t = setup(answer);
    t.fetchSnapshot.mockImplementation(async () => rows(true) as never);
    await t.snapshot.load();
    const settled = t.store.deleteChunk(CHUNK).then(() => null, (e: unknown) => e);
    return { ...t, settled };
  };

  it.each([
    ["gone", true],
    ["still there", false],
    ["unread", null],
  ] as const)("the step %s: kept %s, told by nobody here", async (state, kept) => {
    const t = await start(() => lost);
    if (state === "unread") t.fetchSnapshot.mockRejectedValue(new Error("offline"));
    else t.fetchSnapshot.mockImplementation(async () => rows(state === "still there") as never);
    await vi.advanceTimersByTimeAsync(0);
    const error = await t.settled;
    expect((error as WriteOutcomeUnknownError).kept).toBe(kept);
    expect(isReportedFailure(error)).toBe(false);
    expect(t.rpc).toHaveBeenCalledTimes(1);
  });

  it("is not known past the time limit while the request is open; its late answer takes the row", async () => {
    let answer!: (result: RpcResult) => void;
    const t = await start(() => new Promise<RpcResult>((resolve) => (answer = resolve)));
    await vi.advanceTimersByTimeAsync(1_000);
    expect(((await t.settled) as WriteOutcomeUnknownError).kept).toBeNull();
    expect(await t.store.getChunks(BIT)).toHaveLength(1);
    t.fetchSnapshot.mockImplementation(async () => rows(false) as never);
    answer(ok(applied()));
    await vi.advanceTimersByTimeAsync(0);
    expect(await t.store.getChunks(BIT)).toHaveLength(0);
  });
});

describe("restore: an unknown outcome says whether the item came back", () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  type Kind = "node" | "bit";
  const rowsWith = (kind: Kind, state: "trashed" | "live" | "gone") => {
    const deletedAt = state === "trashed" ? 5 : null;
    const nodes = [nodeToRow({ ...baseEntities.node, id: NODE, deletedAt: kind === "node" ? deletedAt : null }, USER)];
    const bits = [bitToRow({ ...baseEntities.bit, id: BIT, parentId: NODE, deletedAt: kind === "bit" ? deletedAt : null } as never, USER)];
    return {
      nodes: kind === "node" && state === "gone" ? [] : nodes,
      bits: kind === "bit" && state === "gone" ? [] : bits,
      chunks: [],
      scratch_breakdowns: [],
      staged_candidates: [],
    };
  };

  async function restoring(kind: Kind, answer: () => Promise<RpcResult> | RpcResult) {
    const t = setup(answer);
    t.fetchSnapshot.mockImplementation(async () => rowsWith(kind, "trashed") as never);
    await t.snapshot.load();
    const run = () => (kind === "node" ? t.store.restoreNode(NODE) : t.store.restoreBit(BIT));
    return { ...t, run: () => run().then(() => null, (e: unknown) => e) };
  }
  const NO_ANSWER: RpcResult = { data: null, error: { message: "Failed to fetch" }, status: 0 };

  it.each([
    ["node", "live", true],
    ["node", "trashed", false],
    ["node", "gone", false],
    ["bit", "live", true],
    ["bit", "trashed", false],
    ["bit", "gone", false],
  ] as const)("a %s the refetch shows %s: kept %s", async (kind, state, kept) => {
    const t = await restoring(kind, () => NO_ANSWER);
    t.fetchSnapshot.mockImplementation(async () => rowsWith(kind, state) as never);
    const settled = t.run();
    await vi.advanceTimersByTimeAsync(0);
    const error = await settled;
    expect(error).toBeInstanceOf(WriteOutcomeUnknownError);
    expect((error as WriteOutcomeUnknownError).kept).toBe(kept);
    // The Trash screen shows its own message, so the store does not mark it as told.
    expect(isReportedFailure(error)).toBe(false);
    expect(t.rpc).toHaveBeenCalledTimes(1);
  });

  // Phase 69: the project's row alone does not tell whether its move is undone.
  it.each([
    ["the project back and its task too", null, null, true],
    ["the project back, its task still in Trash", null, 5, false],
    ["nothing back", 5, 5, false],
    ["the project back, its task sent again later", null, 9, true],
  ] as const)("the Undo of a move, %s after a lost answer: kept %s", async (_name, nodeAt, bitAt, kept) => {
    const rows = (node: number | null, bit: number | null) => ({
      ...rowsWith("node", "live"),
      nodes: [nodeToRow({ ...baseEntities.node, id: NODE, deletedAt: node }, USER)],
      bits: [bitToRow({ ...baseEntities.bit, id: BIT, parentId: NODE, deletedAt: bit } as never, USER)],
    });
    const t = setup(() => NO_ANSWER);
    t.fetchSnapshot.mockImplementation(async () => rows(5, 5) as never);
    await t.snapshot.load();
    t.fetchSnapshot.mockImplementation(async () => rows(nodeAt, bitAt) as never);
    const settled = t.store.undoTrashNode(NODE, 5).then(() => null, (e: unknown) => e);
    await vi.advanceTimersByTimeAsync(0);
    expect(((await settled) as WriteOutcomeUnknownError).kept).toBe(kept);
    expect(t.rpc.mock.calls.map(([name, args]) => [name, args])).toEqual([["undo_trash_node", { p_id: NODE, p_deleted_at: 5 }]]);
  });

  // Task 335: what a restore answers for its Undo, and the Undo itself.
  const TOP = "00000000-0000-4000-8000-000000000009";
  const entry = (id: string, parent_id: string | null, times: object = {}) => ({ id, parent_id, x: 3, y: 4, deleted_at: 5, archived_at: null, ...times });
  const undoOfNode = { state: "trash", id: NODE, nodes: [entry(NODE, null)], bits: [entry(BIT, NODE)], later: "a key of a later server" };
  const undoOfBit = { state: "trash", id: BIT, nodes: [entry(NODE, null)], bits: [entry(BIT, NODE)] };
  const undoOfArchive = { state: "archive", id: TOP, nodes: [entry(TOP, NODE, { deleted_at: null, archived_at: 7 })], bits: [] };

  it("each restore resolves to the undo value as it came, or to null, and tells a way to Home", async () => {
    const at = (parentId: string | null) => ({ nodes: { upserted: [nodeToRow({ ...baseEntities.node, id: TOP, parentId }, USER)], deleted: [] } });
    const cases = [
      ["restoreNode", applied({}, { id: NODE, undo: undoOfNode }), { undo: undoOfNode, wentHome: false }],
      ["restoreBit", applied({}, { id: BIT, undo: undoOfBit }), { undo: undoOfBit, wentHome: false }],
      ["restoreNode", applied({}, { id: NODE }), { undo: null, wentHome: false }],
      ["restoreNode", applied({}, { id: NODE, undo: { state: "trash" } }), { undo: null, wentHome: false }],
      ["unarchiveNode", applied(at(null), { id: NODE, undo: undoOfArchive }), { undo: undoOfArchive, wentHome: true }],
      ["unarchiveNode", applied(at(NODE), { id: NODE, undo: undoOfArchive }), { undo: undoOfArchive, wentHome: false }],
      ["unarchiveNode", applied(at(null), { id: NODE, undo: { ...undoOfArchive, nodes: [entry(TOP, null, { archived_at: 7 })] } }),
        { undo: { ...undoOfArchive, nodes: [entry(TOP, null, { archived_at: 7 })] }, wentHome: false }],
      ["unarchiveNode", applied({}, null), { undo: null, wentHome: false }],
    ] as const;
    for (const [method, answer, result] of cases) {
      const t = setup(() => ok(answer));
      await t.snapshot.load();
      await expect(t.store[method](NODE), JSON.stringify(answer.result)).resolves.toEqual(result);
    }
  });

  it("the Undo of a restore is one call with the value as it came; one without its item's entry is not sent", async () => {
    const t = setup(() => ok(applied()));
    await t.snapshot.load();
    await expect(t.store.undoRestore(undoOfNode as never)).resolves.toBeUndefined();
    expect(t.rpc.mock.calls.map(([name, args]) => [name, args])).toEqual([["undo_restore", { p_undo: undoOfNode }]]);
    await expect(t.store.undoRestore({ ...undoOfNode, nodes: [] } as never)).rejects.toThrow();
    await expect(t.store.undoRestore({ ...undoOfBit, state: "archive" } as never)).rejects.toThrow();
    expect(t.rpc).toHaveBeenCalledTimes(1);
  });

  it("the Undo of a restore, refused: the rule's code, and nobody was told", async () => {
    for (const code of ["invalid_input", "invalid_target"]) {
      const t = setup(() => ok(rejected(code)));
      await t.snapshot.load();
      const error = await t.store.undoRestore(undoOfNode as never).catch((e: unknown) => e);
      expect(error).toBeInstanceOf(WriteRejectedError);
      expect((error as WriteRejectedError).rejection.code).toBe(code);
      expect(isReportedFailure(error)).toBe(false);
    }
    const gone = setup(() => ok(rejected("not_found")));
    await gone.snapshot.load();
    await expect(gone.store.undoRestore(undoOfBit as never)).rejects.toThrow(`Bit not found: ${BIT}`);
  });

  it.each([
    ["Node", undoOfNode, "nodes", { deletedAt: 5 }, true],
    ["Node still live", undoOfNode, "nodes", {}, false],
    ["Node sent to Trash again", undoOfNode, "nodes", { deletedAt: 9 }, false],
    ["Node gone", undoOfNode, "nodes", null, false],
    ["Bit", undoOfBit, "bits", { deletedAt: 5 }, true],
    ["Bit still live, its Node in Trash at that time", undoOfBit, "bits", {}, false],
    ["Node of the Archive", undoOfArchive, "nodes", { archivedAt: 7 }, true],
    ["Node of the Archive, archived again", undoOfArchive, "nodes", { archivedAt: 8 }, false],
    ["Node of the Archive, in Trash at that time", undoOfArchive, "nodes", { deletedAt: 7 }, false],
  ] as const)("the Undo of a restore after a lost answer, %s: judged by the former time", async (_name, undo, table, now, kept) => {
    const t = setup(() => NO_ANSWER);
    await t.snapshot.load();
    const node = { ...baseEntities.node, id: undo.id };
    const bit = { ...baseEntities.bit, id: undo.id, parentId: NODE };
    t.fetchSnapshot.mockImplementation(async () => ({
      nodes: [...(table === "bits" ? [nodeToRow({ ...baseEntities.node, id: NODE, deletedAt: 5 }, USER)] : now ? [nodeToRow({ ...node, ...now }, USER)] : [])],
      bits: table === "bits" && now ? [bitToRow({ ...bit, ...now } as never, USER)] : [],
      chunks: [], scratch_breakdowns: [], staged_candidates: [],
    }) as never);
    const settled = t.store.undoRestore(undo as never).then(() => null, (e: unknown) => e);
    await vi.advanceTimersByTimeAsync(0);
    const error = await settled;
    expect(error).toBeInstanceOf(WriteOutcomeUnknownError);
    expect((error as WriteOutcomeUnknownError).kept).toBe(kept);
    expect(t.rpc).toHaveBeenCalledTimes(1);
  });

  it("the Undo of a restore whose refetch failed is not known, and it waits for the item's other writes", async () => {
    let answer!: (result: RpcResult) => void;
    const t = setup((name) => (name === "update_node" ? new Promise<RpcResult>((resolve) => (answer = resolve)) : NO_ANSWER));
    await t.snapshot.load();
    const edit = t.store.updateNode(NODE, { title: "x" }).catch(() => undefined);
    const settled = t.store.undoRestore(undoOfNode as never).then(() => null, (e: unknown) => e);
    await vi.advanceTimersByTimeAsync(0);
    expect(t.rpc.mock.calls.map(([name]) => name)).toEqual(["update_node"]);
    t.fetchSnapshot.mockRejectedValue(new Error("offline"));
    answer(ok(applied({ nodes: { upserted: [nodeToRow({ ...baseEntities.node, id: NODE, title: "x" }, USER)], deleted: [] } })));
    await edit;
    await vi.advanceTimersByTimeAsync(0);
    expect(t.rpc.mock.calls.map(([name]) => name)).toEqual(["update_node", "undo_restore"]);
    expect(((await settled) as WriteOutcomeUnknownError).kept).toBeNull();
  });

  it("the Undo of a restore is not sent while offline, and an answer after the account was left is told to nobody", async () => {
    const reportOffline = vi.fn();
    const off = setup(() => ok(applied()));
    const store = createSupabaseStore(off.snapshot, () => ({ rpc: off.rpc }) as unknown as GriddoSupabaseClient, { isOffline: () => true, reportOffline });
    const offline = await store.undoRestore(undoOfNode as never).catch((e: unknown) => e);
    expect(offline).toBeInstanceOf(WriteOfflineError);
    expect(reportOffline).toHaveBeenCalledTimes(1);
    expect(off.rpc).not.toHaveBeenCalled();

    let answer!: (result: RpcResult) => void;
    const t = setup(() => new Promise<RpcResult>((resolve) => (answer = resolve)));
    await t.snapshot.load();
    const settled = t.store.undoRestore(undoOfNode as never).then(() => null, (e: unknown) => e);
    await vi.advanceTimersByTimeAsync(0);
    t.snapshot.reset();
    answer(ok(rejected("not_found")));
    await vi.advanceTimersByTimeAsync(0);
    expect(isReportedFailure(await settled)).toBe(true);
  });

  // Task 336: the Undo of an archive.
  it("the Undo of an archive is one call, and tells whether a project went to Home, and which", async () => {
    for (const [result, wentHome] of [
      [{ id: NODE, went_home: null }, null], [{ id: NODE, went_home: NODE }, NODE], [{ id: NODE, went_home: TOP }, TOP], [{ id: NODE }, null], [null, null],
    ] as const) {
      const t = setup(() => ok(applied({}, result)));
      await t.snapshot.load();
      await expect(t.store.undoArchiveNode(NODE, 7)).resolves.toEqual({ wentHome });
      expect(t.rpc.mock.calls.map(([name, args]) => [name, args])).toEqual([["undo_archive_node", { p_id: NODE, p_archived_at: 7 }]]);
    }
  });

  it("the Undo of an archive, refused: the rule's code, a full Home told apart, and nobody was told", async () => {
    for (const rejection of [{ code: "grid_full" }, { code: "grid_full", home: true }, { code: "invalid_target" }, { code: "not_found" }] as const) {
      const t = setup(() => ok({ ...rejected(rejection.code), rejection }));
      await t.snapshot.load();
      const error = await t.store.undoArchiveNode(NODE, 7).catch((e: unknown) => e);
      expect(error).toBeInstanceOf(WriteRejectedError);
      expect((error as WriteRejectedError).rejection).toEqual(rejection);
      expect(isReportedFailure(error)).toBe(false);
    }
  });

  it.each([
    ["live", {}, true],
    ["still in the Archive", { archivedAt: 7 }, false],
    ["in Trash", { deletedAt: 7 }, false],
    ["archived and in Trash", { archivedAt: 7, deletedAt: 9 }, false],
    ["gone", null, false],
  ] as const)("the Undo of an archive after a lost answer, the project %s", async (_name, now, kept) => {
    const t = setup(() => NO_ANSWER);
    await t.snapshot.load();
    t.fetchSnapshot.mockImplementation(async () => ({
      ...rowsWith("node", "live"), nodes: now ? [nodeToRow({ ...baseEntities.node, id: NODE, ...now }, USER)] : [],
    }) as never);
    const settled = t.store.undoArchiveNode(NODE, 7).then(() => null, (e: unknown) => e);
    await vi.advanceTimersByTimeAsync(0);
    const error = await settled;
    expect(error).toBeInstanceOf(WriteOutcomeUnknownError);
    expect((error as WriteOutcomeUnknownError).kept).toBe(kept);
    expect(t.rpc).toHaveBeenCalledTimes(1);
  });

  it("the Undo of an archive waits for the archive itself, and is not known when the refetch failed", async () => {
    let answer!: (result: RpcResult) => void;
    const t = setup((name) => (name === "archive_node" ? new Promise<RpcResult>((resolve) => (answer = resolve)) : NO_ANSWER));
    await t.snapshot.load();
    const archive = t.store.archiveNode(NODE).catch(() => undefined);
    const settled = t.store.undoArchiveNode(NODE, 7).then(() => null, (e: unknown) => e);
    await vi.advanceTimersByTimeAsync(0);
    expect(t.rpc.mock.calls.map(([name]) => name)).toEqual(["archive_node"]);
    t.fetchSnapshot.mockRejectedValue(new Error("offline"));
    answer(ok(applied({ nodes: { upserted: [nodeToRow({ ...baseEntities.node, id: NODE, archivedAt: 7 }, USER)], deleted: [] } })));
    await archive;
    await vi.advanceTimersByTimeAsync(0);
    expect(t.rpc.mock.calls.map(([name]) => name)).toEqual(["archive_node", "undo_archive_node"]);
    expect(((await settled) as WriteOutcomeUnknownError).kept).toBeNull();
  });

  it("the Undo of an archive is not sent while offline, and an answer after the account was left is told to nobody", async () => {
    const reportOffline = vi.fn();
    const off = setup(() => ok(applied()));
    const store = createSupabaseStore(off.snapshot, () => ({ rpc: off.rpc }) as unknown as GriddoSupabaseClient, { isOffline: () => true, reportOffline });
    await expect(store.undoArchiveNode(NODE, 7)).rejects.toBeInstanceOf(WriteOfflineError);
    expect(reportOffline).toHaveBeenCalledTimes(1);
    expect(off.rpc).not.toHaveBeenCalled();

    for (const late of [applied({}, { id: NODE, went_home: null }), rejected("grid_full")]) {
      let answer!: (result: RpcResult) => void;
      const t = setup(() => new Promise<RpcResult>((resolve) => (answer = resolve)));
      await t.snapshot.load();
      const settled = t.store.undoArchiveNode(NODE, 7).then(() => null, (e: unknown) => e);
      await vi.advanceTimersByTimeAsync(0);
      t.snapshot.reset();
      answer(ok(late));
      await vi.advanceTimersByTimeAsync(0);
      expect(isReportedFailure(await settled)).toBe(true);
    }
  });

  it.each(["node", "bit"] as const)("a %s whose refetch failed is not known", async (kind) => {
    const t = await restoring(kind, () => NO_ANSWER);
    t.fetchSnapshot.mockRejectedValue(new Error("offline"));
    const settled = t.run();
    await vi.advanceTimersByTimeAsync(0);
    expect(((await settled) as WriteOutcomeUnknownError).kept).toBeNull();
    expect(t.rpc).toHaveBeenCalledTimes(1);
  });

  it("a refetch answered while the request is still open settles nothing", async () => {
    const t = await restoring("bit", () => new Promise<RpcResult>(() => undefined));
    t.fetchSnapshot.mockImplementation(async () => rowsWith("bit", "live") as never);
    const settled = t.run();
    await vi.advanceTimersByTimeAsync(1_000);
    expect(((await settled) as WriteOutcomeUnknownError).kept).toBeNull();
    expect(t.rpc).toHaveBeenCalledTimes(1);
  });

  it("does not settle before the refetch has answered", async () => {
    const t = await restoring("bit", () => NO_ANSWER);
    let answer!: () => void;
    t.fetchSnapshot.mockImplementation(
      () => new Promise((resolve) => { answer = () => resolve(rowsWith("bit", "live") as never); }),
    );
    let done = false;
    const settled = t.run().then((error) => { done = true; return error; });
    await vi.advanceTimersByTimeAsync(500);
    expect(done).toBe(false);
    answer();
    await vi.advanceTimersByTimeAsync(0);
    expect(((await settled) as WriteOutcomeUnknownError).kept).toBe(true);
  });
});

describe("write method coverage", () => {
  beforeEach(() => vi.clearAllMocks());

  it("every write method is mapped to a function or sends no request", () => {
    const { store } = setup(() => ok(applied()));
    const reads = new Set([
      "liveRead", "getNode", "getNodes", "getAllActiveNodes", "getBit", "getBits", "getBitsForNode",
      "getAllActiveBits", "getScratchArchiveEligibility", "getPlacementUndoTruth", "getScratchBreakdowns", "getAllScratchBreakdowns",
      "getStagedCandidates", "getAllStagedCandidates", "getChunks", "getActiveGridContents",
      "getCalendarItems", "getTrashedItems", "getArchivedItems", "searchAll", "getGridOccupancy",
    ]);
    const writes = Object.keys(store).filter((key) => !reads.has(key)).sort();
    const covered = Object.keys(WRITE_FUNCTION).sort();
    expect(covered).toEqual(writes);
  });
});
