import { beforeAll, describe, expect, it } from "vitest";
import type { Node } from "@/lib/db/schema";
import { parseSnapshotValue, SnapshotStore, type AccountView } from "@/lib/db/snapshot-store";
import { callWrite, fetchSnapshotValue } from "@/lib/db/supabase-calls";
import type { GriddoSupabaseClient } from "@/lib/db/supabase-client";
import { WRITE_FUNCTION, createSupabaseStore } from "@/lib/db/supabase-store";
import { DeadlineConflictError, WriteRejectedError } from "@/lib/db/write-errors";
import { connect } from "./helpers/db";
import { pass } from "./helpers/lifecycle";
import { createTestUser, signedInClient } from "./helpers/users";

// The ordinary writes of the Supabase store against the real functions on local Supabase (Task 227
// Stage 2): each method reaches its function with one request (Empty Trash then reads the account
// again, Task 338), and after every call the snapshot base equals a fresh get_snapshot (S31: snapshot before + `changes` = snapshot after).

const DAY = 86_400_000;
const NOW = Date.now();
const GREEN = "hsl(120, 60%, 40%)";

let client: GriddoSupabaseClient;
// The same account in another tab: its calls are not counted and do not reach `snapshot`.
let otherTab: GriddoSupabaseClient;
let snapshot: SnapshotStore;
let store: ReturnType<typeof createSupabaseStore>;
let userId: string;
const calls: string[] = [];

beforeAll(async () => {
  const user = await createTestUser("store");
  userId = user.id;
  otherTab = (await signedInClient(user)) as unknown as GriddoSupabaseClient;
  const raw = await signedInClient(user);
  const original = raw.rpc.bind(raw);
  (raw as unknown as { rpc: unknown }).rpc = (name: string, args?: object) => {
    calls.push(name);
    return original(name as never, args as never);
  };
  client = raw as unknown as GriddoSupabaseClient;
  snapshot = new SnapshotStore({ fetchSnapshot: () => fetchSnapshotValue(client) });
  store = createSupabaseStore(snapshot, () => client);
});

// Runs `action`, asserts it sent exactly one request, to the method's function, and nothing else but
// `then`, and that the snapshot base then equals a fresh snapshot.
async function oneCall<T>(method: keyof typeof WRITE_FUNCTION, action: () => Promise<T>, then: string[] = []): Promise<T> {
  calls.length = 0;
  const result = await action();
  expect(calls, `${method} requests`).toEqual([WRITE_FUNCTION[method], ...then]);
  await expectBaseIsFresh();
  return result;
}

// A function called as the store would, without its method: the answer's `changes` reach the base and
// nothing else does. archive_bit() and unarchive_bit() stay in the database for older code, while the
// store's methods go (Phase 73); the store reads the account again after empty_trash(), which would hide
// what its answer left out.
async function plainCall(fn: "archive_bit" | "unarchive_bit" | "empty_trash", args: { p_id?: string } = {}) {
  calls.length = 0;
  const outcome = await snapshot.command({ key: args.p_id ? `bits:${args.p_id}` : "account", send: () => callWrite(client, fn, args) });
  expect(calls).toEqual([fn]);
  // A refusal resolves too, and it writes nothing.
  expect(outcome).toMatchObject({ outcome: "applied", envelope: { status: "applied" } });
  await expectBaseIsFresh();
}

const sortedById = (rows: ReadonlyMap<string, { id: string }>) =>
  [...rows.values()].sort((a, b) => (a.id < b.id ? -1 : 1));

async function expectBaseIsFresh() {
  const fresh = parseSnapshotValue(await fetchSnapshotValue(client));
  if (fresh.kind !== "snapshot") throw new Error("expected a snapshot");
  const view = snapshot.getState().view;
  for (const table of Object.keys(fresh.data) as Array<keyof AccountView>) {
    // Map order follows insertion, which differs between a patched base and a fresh load.
    expect(sortedById(view[table]), table).toEqual(sortedById(fresh.data[table]));
  }
}

const nodeData = (x: number, extra: Partial<Node> = {}) => ({
  title: `Node ${x}`,
  color: GREEN,
  icon: "Folder",
  deadline: null,
  deadlineAllDay: false,
  parentId: null,
  level: 0,
  x,
  y: 4,
  ...extra,
});
const bitData = (parentId: string, x: number, extra: Record<string, unknown> = {}) => ({
  title: `Bit ${x}`,
  description: "",
  icon: "Box",
  deadline: null,
  deadlineAllDay: false,
  priority: null,
  parentId,
  x,
  y: 0,
  ...extra,
});

describe("Supabase store: ordinary writes", () => {
  it("ensureSystemNodes creates the account and loads into the base", async () => {
    await oneCall("ensureSystemNodes", () => store.ensureSystemNodes());
    expect(await snapshot.load()).toBe("applied");
    const roles = [...snapshot.getState().view.nodes.values()].map((n) => n.systemRole).sort();
    expect(roles).toEqual(["archive_view", "inbox"]);
  });

  it("creates, updates and deletes through one call each", async () => {
    const node = await oneCall("createNode", () => store.createNode(nodeData(5)));
    expect(node).toMatchObject({ title: "Node 5", level: 0, version: 1 });
    await oneCall("updateNode", () => store.updateNode(node.id, { title: "Renamed" }));
    expect((await store.getNode(node.id))?.title).toBe("Renamed");

    const bit = await oneCall("createBit", () => store.createBit(bitData(node.id, 0)));
    expect(bit).toMatchObject({ status: "active", version: 1 });
    await oneCall("updateBit", () => store.updateBit(bit.id, { priority: "high" }));

    const chunk = await oneCall("createChunk", () =>
      store.createChunk({ title: "C1", description: "", time: null, timeAllDay: false, order: 0, parentId: bit.id }),
    );
    await oneCall("updateChunk", () => store.updateChunk(chunk.id, { status: "complete" }));
    expect((await store.getBit(bit.id))?.status).toBe("complete");
    await oneCall("deleteChunk", () => store.deleteChunk(chunk.id));
    expect(await store.getChunks(bit.id)).toEqual([]);
  });

  it("reorders Chunks with one call", async () => {
    const node = await store.createNode(nodeData(6));
    const bit = await store.createBit(bitData(node.id, 0));
    const chunks = [];
    for (let order = 0; order < 3; order += 1) {
      chunks.push(
        await store.createChunk({ title: `C${order}`, description: "", time: null, timeAllDay: false, order, parentId: bit.id }),
      );
    }
    const wanted = [chunks[2].id, chunks[0].id, chunks[1].id];
    await oneCall("reorderChunks", () => store.reorderChunks(bit.id, wanted));
    expect((await store.getChunks(bit.id)).map((c) => c.id)).toEqual(wanted);
    await expect(store.reorderChunks(bit.id, [chunks[0].id])).rejects.toMatchObject({ rejection: { code: "invalid_input" } });
    await expectBaseIsFresh();
  });

  it("a step's date and its place are one request, and the list shown at once is the list that is saved (25, 26, 27)", async () => {
    const node = await store.createNode(nodeData(14));
    const bit = await store.createBit(bitData(node.id, 0));
    const steps: { id: string }[] = [];
    for (const [order, day] of [25, 27, 31].entries()) {
      steps.push(await store.createChunk({ title: `C${day}`, description: "", time: NOW + day * DAY, timeAllDay: false, order, parentId: bit.id }));
    }
    const list = async () => (await store.getChunks(bit.id)).map(({ id, time, order }) => ({ id, time, order }));
    let shown: unknown;
    await oneCall("updateChunk", async () => {
      const saved = store.updateChunk(steps[2].id, { time: NOW + 26 * DAY }, { place: { after: steps[0].id } });
      shown = await list();
      await saved;
    });
    const wanted = [[0, 25], [2, 26], [1, 27]].map(([step, day], order) => ({ id: steps[step].id, time: NOW + day * DAY, order }));
    expect(await list()).toEqual(wanted);
    expect(shown).toEqual(await list());
    await expectBaseIsFresh();
  });

  it("the parent extension is one request that extends the Node or the Bit", async () => {
    const node = await store.createNode(nodeData(7, { deadline: NOW + DAY }));
    const bit = await store.createBit(bitData(node.id, 0));
    await expect(store.updateBit(bit.id, { deadline: NOW + 3 * DAY })).rejects.toBeInstanceOf(DeadlineConflictError);
    await oneCall("updateBit", () =>
      store.updateBit(bit.id, { deadline: NOW + 3 * DAY, deadlineAllDay: false }, { extendParent: true }),
    );
    expect((await store.getNode(node.id))?.deadline).toBe(NOW + 3 * DAY);

    const chunk = await store.createChunk({ title: "C", description: "", time: null, timeAllDay: false, order: 0, parentId: bit.id });
    await expect(store.updateChunk(chunk.id, { time: NOW + 5 * DAY })).rejects.toThrow("Chunk time cannot exceed parent bit deadline");
    await expect(store.updateChunk(chunk.id, { time: NOW + 5 * DAY }, { extendParent: true })).rejects.toThrow(
      "Chunk time cannot exceed parent node deadline",
    );
    await store.updateNode(node.id, { deadline: null });
    await oneCall("updateChunk", () => store.updateChunk(chunk.id, { time: NOW + 5 * DAY }, { extendParent: true }));
    expect((await store.getBit(bit.id))?.deadline).toBe(NOW + 5 * DAY);
  });

  it("a create and a project's edit extend the parent in one request; without that they are refused (Task 299)", async () => {
    const parent = await store.createNode(nodeData(13, { deadline: NOW + DAY }));
    const parentOf = async () => (await store.getNode(parent.id))!;
    const before = (await parentOf()).version;
    // Extended, the parent has the item's date and one version more.
    const task = await oneCall("createBit", () =>
      store.createBit(bitData(parent.id, 0, { deadline: NOW + 2 * DAY }), { extendParent: true }),
    );
    expect(task.deadline).toBe(NOW + 2 * DAY);
    expect(await parentOf()).toMatchObject({ deadline: NOW + 2 * DAY, version: before + 1 });
    const inner = { parentId: parent.id, level: 1, y: 1 };
    const project = await oneCall("createNode", () =>
      store.createNode(nodeData(1, { ...inner, deadline: NOW + 3 * DAY }), { extendParent: true }),
    );
    expect(await parentOf()).toMatchObject({ deadline: NOW + 3 * DAY, version: before + 2 });
    await oneCall("updateNode", () =>
      store.updateNode(project.id, { deadline: NOW + 4 * DAY, deadlineAllDay: true }, { parentDeadline: "extend" }),
    );
    expect((await store.getNode(project.id))?.deadline).toBe(NOW + 4 * DAY);
    expect(await parentOf()).toMatchObject({ deadline: NOW + 4 * DAY, deadlineAllDay: true, version: before + 3 });

    // The parent's date is moved in another tab, which this snapshot does not know: each refusal
    // brings its present row.
    const elsewhere = async (deadline: number) => {
      const { error } = await otherTab.rpc("update_node", { p_id: parent.id, p_changes: { deadline } });
      expect(error).toBeNull();
    };
    const refusals: Array<[keyof typeof WRITE_FUNCTION, () => Promise<unknown>]> = [
      ["createBit", () => store.createBit(bitData(parent.id, 1, { deadline: NOW + 9 * DAY }))],
      ["createNode", () => store.createNode(nodeData(2, { ...inner, deadline: NOW + 9 * DAY }))],
      ["updateNode", () => store.updateNode(project.id, { deadline: NOW + 9 * DAY }, { parentDeadline: "refuse" })],
    ];
    for (const [index, [method, run]] of refusals.entries()) {
      const present = NOW + (5 + index) * DAY;
      await elsewhere(present);
      expect((await parentOf()).deadline).not.toBe(present);
      await oneCall(method, () => expect(run()).rejects.toBeInstanceOf(DeadlineConflictError));
      expect((await parentOf()).deadline).toBe(present);
    }

    // Left out, the parent's deadline is not looked at, as before.
    await oneCall("updateNode", () => store.updateNode(project.id, { deadline: NOW + 9 * DAY }));
    expect((await parentOf()).deadline).toBe(NOW + 7 * DAY);
  });

  it("an earlier deadline takes along what is inside, in one request; a misfit is refused (Task 307)", async () => {
    const [soon, later] = [NOW + DAY, NOW + 5 * DAY];
    const project = await store.createNode(nodeData(15, { deadline: NOW + 9 * DAY }));
    const inner = await store.createNode(nodeData(0, { parentId: project.id, level: 1, y: 3, deadline: later }));
    const [task, other] = [
      await store.createBit(bitData(inner.id, 0, { deadline: later })),
      await store.createBit(bitData(project.id, 1, { deadline: later })),
    ];
    const step = await store.createChunk({ title: "S", description: "", time: later, timeAllDay: false, order: 0, parentId: task.id });
    // Finished in another tab, which this snapshot does not know: left, and its present row comes back.
    const { error } = await otherTab.rpc("update_bit", { p_id: other.id, p_changes: { status: "complete" } });
    expect(error).toBeNull();
    const at = { deadline: soon, deadlineAllDay: false };
    await oneCall("updateNode", () =>
      store.updateNode(project.id, at, {
        pull: { nodes: [{ id: inner.id, ...at }], bits: [task, other].map(({ id }) => ({ id, ...at })), chunks: [{ id: step.id, time: soon, timeAllDay: false }] },
      }),
    );
    for (const row of [await store.getNode(project.id), await store.getNode(inner.id), await store.getBit(task.id)]) {
      expect(row).toMatchObject({ deadline: soon, version: 2 });
    }
    expect(await store.getBit(other.id)).toMatchObject({ deadline: later, status: "complete" });
    expect((await store.getChunks(task.id))[0].time).toBe(soon);

    const earlier = { deadline: soon - 60_000, deadlineAllDay: false };
    await oneCall("updateBit", () =>
      store.updateBit(task.id, earlier, { pull: { chunks: [{ id: step.id, time: soon - 60_000, timeAllDay: false }] } }),
    );
    expect((await store.getChunks(task.id))[0].time).toBe(soon - 60_000);

    await oneCall("updateBit", () =>
      expect(
        store.updateBit(task.id, { deadline: soon - 120_000, deadlineAllDay: false }, { pull: { chunks: [{ id: step.id, time: soon, timeAllDay: false }] } }),
      ).rejects.toMatchObject({ rejection: { code: "invalid_input" } }),
    );
    expect((await store.getBit(task.id))?.deadline).toBe(soon - 60_000);
  });

  it("lifecycle: trash, restore, archive, unarchive, hard delete, Empty Trash, cleanup", async () => {
    const node = await store.createNode(nodeData(8));
    const bit = await store.createBit(bitData(node.id, 1));
    await oneCall("softDeleteBit", () => store.softDeleteBit(bit.id));
    await oneCall("restoreBit", () => store.restoreBit(bit.id));
    await plainCall("archive_bit", { p_id: bit.id });
    expect((await store.getBit(bit.id))?.archivedAt).toEqual(expect.any(Number));
    await plainCall("unarchive_bit", { p_id: bit.id });
    expect(await store.getBit(bit.id)).toMatchObject({ archivedAt: null, deletedAt: null });
    await oneCall("softDeleteNode", () => store.softDeleteNode(node.id));
    await oneCall("restoreNode", () => store.restoreNode(node.id));
    await oneCall("archiveNode", () => store.archiveNode(node.id));
    await oneCall("unarchiveNode", () => store.unarchiveNode(node.id));

    await store.softDeleteBit(bit.id);
    await oneCall("hardDeleteBit", () => store.hardDeleteBit(bit.id));
    expect(await store.getBit(bit.id)).toBeUndefined();
    await store.softDeleteNode(node.id);
    await oneCall("hardDeleteNode", () => store.hardDeleteNode(node.id));
    expect(await store.getNode(node.id)).toBeUndefined();

    const a = await store.createNode(nodeData(9));
    const b = await store.createBit(bitData(a.id, 2));
    await store.softDeleteNode(a.id);
    const result = await oneCall("emptyTrash", () => store.emptyTrash(), ["get_snapshot"]);
    expect(result).toEqual({ status: "deleted" });
    expect(await store.getNode(a.id)).toBeUndefined();
    expect(await store.getBit(b.id)).toBeUndefined();

    const c = await store.createNode(nodeData(9));
    const d = await store.createBit(bitData(c.id, 2));
    await store.softDeleteNode(c.id);
    await plainCall("empty_trash");
    expect(await store.getNode(c.id)).toBeUndefined();
    expect(await store.getBit(d.id)).toBeUndefined();

    await oneCall("cleanupExpiredTrash", () => store.cleanupExpiredTrash());
  });

  // Phase 69 mi-2: the second call finds nothing to delete, so its answer names no id.
  it("Empty Trash after another tab has emptied it: nothing is listed any more", async () => {
    const node = await store.createNode(nodeData(4));
    const bit = await store.createBit(bitData(node.id, 7));
    const live = await store.createNode(nodeData(5, { y: 5 }));
    await store.softDeleteNode(node.id);
    const first = await otherTab.rpc("empty_trash");
    expect(first.error).toBeNull();
    expect(first.data).toMatchObject({ status: "applied", result: { nodes: 1, bits: 1 } });
    const listed = async () => {
      const { nodes, bits } = await store.getTrashedItems();
      return [...nodes, ...bits].map((item) => item.id).sort();
    };
    expect(await listed()).toEqual([node.id, bit.id].sort());
    await expect(oneCall("emptyTrash", () => store.emptyTrash(), ["get_snapshot"])).resolves.toEqual({ status: "deleted" });
    expect(await listed()).toEqual([]);
    expect(await store.getNode(live.id)).toMatchObject({ deletedAt: null });
  });

  // Phase 69: the project above is in Trash, so the inner one comes out alone, on Home, on its new level.
  it("a restore from the Archive to Home reaches the snapshot with every row it changed", async () => {
    const outer = await store.createNode(nodeData(16));
    const inner = await store.createNode(nodeData(2, { parentId: outer.id, level: 1 }));
    const below = await store.createNode(nodeData(3, { parentId: inner.id, level: 2 }));
    const task = await store.createBit(bitData(inner.id, 4));
    await store.archiveNode(inner.id);
    await store.softDeleteNode(outer.id);
    await oneCall("unarchiveNode", () => store.unarchiveNode(inner.id));
    expect(await store.getNode(inner.id)).toMatchObject({ parentId: null, level: 0, x: 0, y: 0, archivedAt: null, deletedAt: null });
    expect(await store.getNode(below.id)).toMatchObject({ parentId: inner.id, level: 1, archivedAt: null });
    expect(await store.getBit(task.id)).toMatchObject({ parentId: inner.id, archivedAt: null });
    expect((await store.getNode(outer.id))?.deletedAt).not.toBeNull();
  });

  it("a restore from the Archive of what another tab has trashed is refused, and the list no longer holds it", async () => {
    const node = await store.createNode(nodeData(17));
    const task = await store.createBit(bitData(node.id, 5));
    await store.archiveNode(node.id);
    expect((await otherTab.rpc("soft_delete_node", { p_id: node.id })).error).toBeNull();
    const listed = async () => {
      const { nodes, bits } = await store.getArchivedItems();
      return [...nodes, ...bits].map((item) => item.id).filter((id) => id === node.id || id === task.id);
    };
    expect(await listed()).toHaveLength(2);
    await expect(store.unarchiveNode(node.id)).rejects.toMatchObject({ rejection: { code: "invalid_target" } });
    expect(await listed()).not.toContain(node.id);
    await vi_waitForBase();
    expect(await listed()).toEqual([]);
  });

  it("the Undo of a project's move is one call, also when something inside brought the project back first", async () => {
    const outer = await store.createNode(nodeData(3));
    const inner = await store.createNode(nodeData(2, { parentId: outer.id, level: 1 }));
    const task = await store.createBit(bitData(outer.id, 6));
    await store.softDeleteNode(inner.id);
    await store.softDeleteNode(outer.id);
    const movedAt = (await store.getNode(outer.id))!.deletedAt!;
    await oneCall("undoTrashNode", async () => store.undoTrashNode(inner.id, (await store.getNode(inner.id))!.deletedAt!));
    expect((await store.getNode(outer.id))?.deletedAt).toBeNull();
    expect((await store.getBit(task.id))?.deletedAt).toBe(movedAt);
    await oneCall("undoTrashNode", () => store.undoTrashNode(outer.id, movedAt));
    expect((await store.getBit(task.id))?.deletedAt).toBeNull();
  });

  // Task 335, its observable acceptance: `home` is 집안일, `move` 이사 inside it, `quote` 이사 업체 비교.
  describe("the Undo of a restore is one call and gives the days back", () => {
    const later = async (ms: number) => {
      const db = await connect();
      try {
        await pass(db, userId, ms);
      } finally {
        await db.end();
      }
      expect(await snapshot.refetch()).toBe("applied");
    };
    const grown = async (x: number) => {
      const home = await store.createNode(nodeData(x, { y: 6 }));
      const dishes = await store.createBit(bitData(home.id, 1));
      const move = await store.createNode(nodeData(2, { parentId: home.id, level: 1 }));
      const quote = await store.createBit(bitData(move.id, 3));
      return { home: home.id, dishes: dishes.id, move: move.id, quote: quote.id };
    };

    it("이사 with 2 days left in Trash has 2 days left again", async () => {
      const i = await grown(1);
      await store.softDeleteNode(i.move);
      await later(28 * DAY);
      const at = (await store.getNode(i.move))!.deletedAt;
      const { undo, wentHome } = await oneCall("restoreNode", () => store.restoreNode(i.move));
      expect(wentHome).toBe(false);
      expect((await store.getNode(i.move))!.deletedAt).toBeNull();
      await oneCall("undoRestore", () => store.undoRestore(undo!));
      expect((await store.getNode(i.move))!.deletedAt).toBe(at);
      expect((await store.getBit(i.quote))!.deletedAt).toBe(at);
      // Another tab restored it first: nothing written, so nothing to undo.
      expect((await otherTab.rpc("restore_node", { p_id: i.move })).error).toBeNull();
      await expect(store.restoreNode(i.move)).resolves.toEqual({ undo: null, wentHome: false });
      expect(await snapshot.refetch()).toBe("applied");
    });

    it("이사 업체 비교 goes back with both projects, and a later restore of 집안일 brings everything", async () => {
      const i = await grown(2);
      await store.softDeleteNode(i.home);
      await later(5 * DAY);
      const { undo } = await oneCall("restoreBit", () => store.restoreBit(i.quote));
      expect((await store.getNode(i.home))!.deletedAt).toBeNull();
      await oneCall("undoRestore", () => store.undoRestore(undo!));
      for (const id of [i.home, i.move]) expect((await store.getNode(id))!.deletedAt).not.toBeNull();
      await oneCall("restoreNode", () => store.restoreNode(i.home));
      for (const id of [i.home, i.move]) expect((await store.getNode(id))!.deletedAt).toBeNull();
      for (const id of [i.dishes, i.quote]) expect((await store.getBit(id))!.deletedAt).toBeNull();
    });

    it("이사, archived long ago and restored to Home, has its day and its place under 집안일 again", async () => {
      const i = await grown(3);
      await store.archiveNode(i.move);
      await later(900 * DAY);
      const before = await store.getNode(i.move);
      await store.softDeleteNode(i.home);
      const { undo, wentHome } = await oneCall("unarchiveNode", () => store.unarchiveNode(i.move));
      expect(wentHome).toBe(true);
      expect(await store.getNode(i.move)).toMatchObject({ parentId: null, level: 0 });
      await oneCall("undoRestore", () => store.undoRestore(undo!));
      const { parentId, level, x, y, archivedAt } = before!;
      expect(await store.getNode(i.move)).toMatchObject({ parentId, level, x, y, archivedAt, deletedAt: null });
      expect(parentId).toBe(i.home);
    });
  });

  // Task 336, its observable acceptance.
  describe("the Undo of an archive is one call", () => {
    const grown = async (x: number) => {
      const home = await store.createNode(nodeData(x, { y: 7 }));
      const dishes = await store.createBit(bitData(home.id, 1));
      const move = await store.createNode(nodeData(2, { parentId: home.id, level: 1 }));
      const quote = await store.createBit(bitData(move.id, 3));
      return { home, dishes, move, quote };
    };
    const isLive = async (i: Awaited<ReturnType<typeof grown>>) => {
      for (const { id } of [i.home, i.move]) expect(await store.getNode(id)).toMatchObject({ archivedAt: null, deletedAt: null });
      for (const { id } of [i.dishes, i.quote]) expect(await store.getBit(id)).toMatchObject({ archivedAt: null, deletedAt: null });
    };

    it("이사, then 집안일 archived: the Undo of 이사 brings both back, and that of 집안일 writes nothing", async () => {
      const i = await grown(1);
      await store.archiveNode(i.move.id);
      const at = (await store.getNode(i.move.id))!.archivedAt!;
      await store.archiveNode(i.home.id);
      const homeAt = (await store.getNode(i.home.id))!.archivedAt!;
      await expect(oneCall("undoArchiveNode", () => store.undoArchiveNode(i.move.id, at))).resolves.toEqual({ wentHome: null });
      await isLive(i);
      const { parentId, x, y } = i.move;
      expect(await store.getNode(i.move.id)).toMatchObject({ parentId, x, y });
      const { version } = (await store.getNode(i.home.id))!;
      await expect(oneCall("undoArchiveNode", () => store.undoArchiveNode(i.home.id, homeAt))).resolves.toEqual({ wentHome: null });
      expect((await store.getNode(i.home.id))!.version).toBe(version);
    });

    it("집안일 in Trash: 이사 goes to Home, and the answer says so", async () => {
      const i = await grown(2);
      await store.archiveNode(i.move.id);
      const at = (await store.getNode(i.move.id))!.archivedAt!;
      await store.softDeleteNode(i.home.id);
      await expect(oneCall("undoArchiveNode", () => store.undoArchiveNode(i.move.id, at))).resolves.toEqual({ wentHome: i.move.id });
      expect(await store.getNode(i.move.id)).toMatchObject({ parentId: null, level: 0, archivedAt: null, deletedAt: null });
    });
  });

  it("promotes a Bit into a Node with one call", async () => {
    const node = await store.createNode(nodeData(10));
    const bit = await store.createBit(bitData(node.id, 3));
    await store.createChunk({ title: "Step", description: "", time: null, timeAllDay: false, order: 0, parentId: bit.id });
    const promoted = await oneCall("promoteBitToNode", () => store.promoteBitToNode(bit.id));
    expect(promoted).toMatchObject({ title: bit.title, level: 1, parentId: node.id });
    expect(await store.getBit(bit.id)).toBeUndefined();
    expect((await store.getBits(promoted.id)).map((b) => b.title)).toEqual(["Step"]);
  });

  it("a rule violation is a rejected write that changes nothing", async () => {
    const node = await store.createNode(nodeData(11));
    const taken = await store.createNode(nodeData(12));
    calls.length = 0;
    const error = await store.updateNode(taken.id, { x: 11, y: 4 }).catch((e: unknown) => e);
    expect(error).toBeInstanceOf(WriteRejectedError);
    expect((error as WriteRejectedError).rejection.code).toBe("cell_taken");
    expect(calls[0]).toBe("update_node");
    await expect(store.softDeleteBit("00000000-0000-4000-8000-00000000dead")).rejects.toThrow(/Bit not found/);
    await vi_waitForBase();
    expect((await store.getNode(node.id))?.x).toBe(11);
  });
});

// A state-dependent rejection refetches once; wait for it, then the base must match the server.
async function vi_waitForBase() {
  await new Promise((resolve) => setTimeout(resolve, 200));
  await expectBaseIsFresh();
}
