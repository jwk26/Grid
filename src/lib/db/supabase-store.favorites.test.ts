import { afterEach, describe, expect, it, vi } from "vitest";
import { baseEntities } from "@/lib/db/boundary-cases";
import { nodeToRow } from "@/lib/db/row-mapping";
import type { Node } from "@/lib/db/schema";
import { SnapshotStore, type Envelope } from "@/lib/db/snapshot-store";
import type { GriddoSupabaseClient } from "@/lib/db/supabase-client";
import { createSupabaseStore } from "@/lib/db/supabase-store";
import { dropReportedFailure, type WriteFailure } from "@/lib/db/write-failure";
import { favoritesOf } from "@/lib/utils/favorites";

// Task 323: the Favorites over the real store and a server that acts by the arguments it gets, as
// `set_favorite()`, `soft_delete_node()`, `archive_node()` and `undo_trash_node()` do. Its commit and its
// answer are two steps, so a read, a timeout or another tab can come between them.

const TIMEOUT = 1_000;
/** A parent has to be a real id, since `updateNode()` checks it: `Q` sits in `P`. */
const P = "00000000-0000-4000-8000-0000000000f0";
const Q = "00000000-0000-4000-8000-0000000000f1";
const TOP = { parentId: null, level: 0 };
type Result = { data: unknown; error: { message: string } | null; status: number };
const OK = (data: Envelope): Result => ({ data, error: null, status: 200 });
const LOST: Result = { data: null, error: { message: "lost" }, status: 0 };
const flush = async () => { for (let i = 0; i < 60; i += 1) await Promise.resolve(); };

/** `places`: the Favorites in order. The rest are ordinary Nodes; `in` sits in `P`, `deep` in `in`. */
async function setup(places: string[], { offline = false } = {}) {
  const rows = new Map<string, Node>();
  for (const id of ["A", "B", "C", "D", "E", "F", "X", "Y", P, "in", "deep", Q]) {
    const at = places.indexOf(id);
    const parent = id === "in" || id === Q ? { parentId: P, level: 1 } : id === "deep" ? { parentId: "in", level: 2 } : TOP;
    rows.set(id, { ...baseEntities.node, ...parent, id, title: id, version: 1, deletedAt: null, archivedAt: null, favoriteOrder: at < 0 ? null : at });
  }
  const write = (id: string, patch: Partial<Node>) => {
    const row = rows.get(id)!;
    rows.set(id, { ...row, ...patch, version: row.version + 1 });
    return id;
  };
  const envelope = (ids: string[]): Envelope => ({
    status: "applied", result: null,
    changes: { nodes: { upserted: ids.map((id) => nodeToRow(rows.get(id)!, "u") as never), deleted: [] } },
  });
  const rejected = (code: string): Envelope => ({ status: "rejected", result: null, changes: {}, rejection: { code } });
  const order = () => [...rows.values()].filter((n) => n.favoriteOrder !== null).sort((a, b) => a.favoriteOrder! - b.favoriteOrder!).map((n) => n.id);
  const inside = (id: string): string[] => [id, ...[...rows.values()].filter((n) => n.parentId === id).flatMap((n) => inside(n.id))];

  const commit = (name: string, args: Record<string, unknown>): Envelope => {
    const undo = args.p_undo as { id: string; nodes: { id: string }[] } | undefined;
    const id = (args.p_node_id ?? args.p_id ?? undo?.id) as string;
    const row = rows.get(id);
    if (!row) return rejected("not_found");
    if (name === "set_favorite") {
      const place = args.p_position as number | null;
      const all = order();
      const others = all.filter((one) => one !== id);
      const next = place === null ? others : [...others.slice(0, place), id, ...others.slice(place)];
      if (next.join() === all.join()) return envelope([]);
      if (place !== null && (row.deletedAt !== null || row.archivedAt !== null)) return rejected("invalid_target");
      const changed = next.flatMap((one, favoriteOrder) => (rows.get(one)!.favoriteOrder === favoriteOrder ? [] : [write(one, { favoriteOrder })]));
      return envelope(place === null ? [...changed, write(id, { favoriteOrder: null })] : changed);
    }
    if (undo) return envelope(undo.nodes.map((one) => write(one.id, { deletedAt: 5, favoriteOrder: null })));
    if (name === "undo_trash_node") return envelope(inside(id).map((one) => write(one, { deletedAt: null })));
    if (name === "update_node") {
      const { parent_id, ...rest } = args.p_changes as { parent_id?: string | null };
      return envelope([write(id, { ...rest, ...(parent_id === undefined ? {} : { parentId: parent_id }) })]);
    }
    const key = name === "archive_node" ? "archivedAt" : "deletedAt";
    return envelope(inside(id).map((one) => write(one, { [key]: 5, favoriteOrder: null })));
  };

  const calls: Array<{ name: string; args: Record<string, unknown>; answer: (result: Result) => void }> = [];
  const client = { rpc: (name: string, args: Record<string, unknown>) => new Promise<Result>((answer) => calls.push({ name, args, answer })) };
  const read = () => ({ nodes: [...rows.values()].map((n) => nodeToRow(n, "u")), bits: [], chunks: [], scratch_breakdowns: [], staged_candidates: [] });
  const fetchSnapshot = vi.fn(async (): Promise<unknown> => read());
  const onRequestResult = vi.fn();
  const failures: WriteFailure[] = [];
  const reportOffline = vi.fn();
  const snapshot = new SnapshotStore({ fetchSnapshot, requestTimeoutMs: TIMEOUT, onRequestResult });
  const store = createSupabaseStore(snapshot, () => client as unknown as GriddoSupabaseClient, {
    reportFailure: (failure) => failures.push(failure), isOffline: () => offline, reportOffline,
  });
  await snapshot.load();
  const run = <T,>(promise: Promise<T>) => promise.catch(dropReportedFailure);
  return {
    store, snapshot, calls, failures, fetchSnapshot, reportOffline, onRequestResult, read, order,
    fav: (id: string, place: number | { lastOf: number } | null) => run(store.setFavorite(id, place)),
    trash: (id: string) => run(store.softDeleteNode(id)),
    archive: (id: string) => run(store.archiveNode(id)),
    /** The Undo of a restore that had brought these Nodes back, the first one the restored item. */
    undoRestore: (...ids: string[]) => run(store.undoRestore({
      state: "trash", id: ids[0], bits: [],
      nodes: ids.map((id) => ({ id, parent_id: null, deleted_at: 5, archived_at: null, x: 0, y: 0 })),
    })),
    /** Another tab, or the server alone. */
    commit: (n: number) => commit(calls[n].name, calls[n].args),
    elsewhere: commit,
    answer: async (n: number, how: "ok" | "lost" | "kept" | string = "ok") => {
      const { name, args, answer } = calls[n];
      if (how === "ok") answer(OK(commit(name, args)));
      else if (how === "lost") answer(LOST);
      else if (how === "kept") { commit(name, args); answer(LOST); }
      else if (how === "error") answer({ data: null, error: { message: "broken" }, status: 500 });
      else answer(OK(rejected(how)));
      await flush();
    },
    shown: () => favoritesOf(snapshot.getState().view.nodes.values()).map((n) => n.id).join(""),
    sent: () => calls.map(({ name, args }) => (name === "set_favorite" ? `${args.p_node_id}${args.p_position}` : name)),
    told: () => failures.map(({ kind, title }) => `${kind}:${title}`),
  };
}

afterEach(() => vi.useRealTimers());

describe("one write", () => {
  it("an add stands fourth of three at once, one request, and the places are 0 to 3", async () => {
    const t = await setup(["A", "B", "C"]);
    void t.fav("X", { lastOf: 5 });
    expect(t.shown()).toBe("ABCX");
    expect(t.snapshot.getState().view.nodes.get("X")?.favoriteOrder).toBe(3);
    await t.answer(0);
    expect([t.shown(), t.order().join(""), t.sent()]).toEqual(["ABCX", "ABCX", ["X3"]]);
    expect(t.snapshot.getState().pending).toEqual([]);
  });

  it("with five it stands fifth and the old fifth sixth, also from the answer's higher versions", async () => {
    const t = await setup(["A", "B", "C", "D", "E"]);
    void t.fav("X", { lastOf: 5 });
    expect(t.shown()).toBe("ABCDXE");
    await t.answer(0);
    expect(t.snapshot.getBase().nodes.get("E")).toMatchObject({ favoriteOrder: 5, version: 2 });
    expect([t.shown(), t.order().join("")]).toEqual(["ABCDXE", "ABCDXE"]);
  });

  it("two adds in a row at the first place both stay in front, and a refused one leaves the other there", async () => {
    for (const how of [undefined, "invalid_target"]) {
      const t = await setup(["A", "B", "C", "D", "E"]);
      void t.fav("X", 0);
      void t.fav("Y", 0);
      expect(t.shown()).toBe("YXABCDE");
      await t.answer(0, how);
      await t.answer(1);
      expect([t.shown(), t.order().join("")]).toEqual(how ? ["YABCDE", "YABCDE"] : ["YXABCDE", "YXABCDE"]);
    }
  });

  it.each([
    ["add", "X", 1, "AXBC", "favorite-add:X"],
    ["move", "C", 0, "CAB", "favorite-move:C"],
    ["remove", "B", null, "AC", "favorite-remove:B"],
  ] as const)("%s shows at once; refused, an error or lost and not kept puts it back with one toast", async (_name, id, place, shown, told) => {
    for (const how of ["invalid_target", "not_found", "error", "lost"]) {
      const t = await setup(["A", "B", "C"]);
      void t.fav(id, place);
      expect(t.shown()).toBe(shown);
      await t.answer(0, how);
      expect([how, t.shown(), t.told(), t.calls.length]).toEqual([how, "ABC", [told], 1]);
    }
    const kept = await setup(["A", "B", "C"]);
    void kept.fav(id, place);
    await kept.answer(0, "kept");
    expect([kept.shown(), kept.told(), kept.calls.length]).toEqual([shown, [], 1]);
  });

  it("an unsettled outcome tells nothing and is not sent again", async () => {
    const t = await setup(["A"]);
    t.fetchSnapshot.mockRejectedValue(new Error("down"));
    void t.fav("X", 0);
    await t.answer(0, "lost");
    expect([t.shown(), t.told(), t.calls.length]).toEqual(["A", [], 1]);
  });

  it("offline changes nothing, sends nothing and shows the offline toast", async () => {
    const t = await setup(["A"], { offline: true });
    await t.fav("X", 0);
    expect([t.shown(), t.calls.length, t.told()]).toEqual(["A", 0, []]);
    expect(t.reportOffline).toHaveBeenCalledTimes(1);
  });

  it("a read that holds the write already, before its answer, moves nothing", async () => {
    for (const place of [{ lastOf: 5 }, 1] as const) {
      const t = await setup(["A", "B", "C", "D", "E", "F"]);
      void t.fav("X", place);
      const before = t.shown();
      t.commit(0);
      await t.snapshot.refetch();
      expect(t.shown()).toBe(before);
    }
  });

  it("an add made in another tab does not make a lost add or move here look failed", async () => {
    const t = await setup(["A", "B"]);
    void t.fav("X", 1);
    t.commit(0);
    t.elsewhere("set_favorite", { p_node_id: "Y", p_position: 0 });
    await t.answer(0, "lost");
    void t.fav("B", 1);
    t.commit(1);
    t.elsewhere("set_favorite", { p_node_id: "C", p_position: 0 });
    const shown = t.shown();
    await t.answer(1, "lost");
    expect(t.told()).toEqual([]);
    expect(shown).toBe("YBAX");
  });
});

describe("two in a row", () => {
  it("go in the order they were made, the second after the first's answer", async () => {
    const t = await setup(["A", "B", "C"]);
    void t.fav("C", 0);
    void t.fav("A", 2);
    expect([t.shown(), t.sent()]).toEqual(["CBA", ["C0"]]);
    await t.answer(0);
    expect(t.sent()).toEqual(["C0", "A2"]);
    await t.answer(1);
    expect([t.shown(), t.order().join("")]).toEqual(["CBA", "CBA"]);
  });

  it("a first that fails takes nothing of the second: C after X, whose add is refused, stands after A", async () => {
    const t = await setup(["A", "B", "C"]);
    void t.fav("X", 1);
    void t.fav("C", 2);
    expect(t.shown()).toBe("AXCB");
    await t.answer(0, "invalid_target");
    expect([t.shown(), t.sent()]).toEqual(["ACB", ["X1", "C1"]]);
    await t.answer(1);
    expect([t.order().join(""), t.told()]).toEqual(["ACB", ["favorite-add:X"]]);
  });

  it("a move of the same project after its add failed is not sent, and says so", async () => {
    const t = await setup(["A", "B"]);
    void t.fav("X", 2);
    void t.fav("X", 0);
    expect(t.shown()).toBe("XAB");
    t.onRequestResult.mockClear();
    await t.answer(0, "error");
    expect([t.shown(), t.sent(), t.told()]).toEqual(["AB", ["X2"], ["favorite-add:X", "favorite-move:X"]]);
    expect(t.onRequestResult).toHaveBeenCalledTimes(1);
    expect(t.snapshot.getState().pending).toEqual([]);
  });

  it("nor does it show while it waits for the read after the add's lost answer", async () => {
    const t = await setup(["A", "B"]);
    void t.fav("X", 2);
    void t.fav("X", 0);
    t.fetchSnapshot.mockImplementation(() => new Promise(() => {}));
    await t.answer(0, "lost");
    expect(t.shown()).toBe("AB");
  });

  it("a place is counted without the writes made after it", async () => {
    const t = await setup(["A", "B", "C"]);
    void t.fav("B", 0);
    void t.fav("X", { lastOf: 5 });
    void t.fav("A", null);
    await t.answer(0);
    expect(t.sent()).toEqual(["B0", "X3"]);
    await t.answer(1);
    await t.answer(2);
    expect([t.order().join(""), t.shown()]).toEqual(["BCX", "BCX"]);
  });

  it("after a lost answer the second waits for the read, and counts the first in", async () => {
    const t = await setup(["A", "B", "C"]);
    void t.fav("X", 3);
    void t.fav("C", 3);
    let finish = () => {};
    t.fetchSnapshot.mockImplementationOnce(() => new Promise((resolve) => (finish = () => resolve(t.read()))));
    await t.answer(0, "kept");
    expect(t.calls).toHaveLength(1);
    finish();
    await flush();
    expect(t.sent()).toEqual(["X3", "C3"]);
    await t.answer(1);
    expect(t.order().join("")).toBe("ABXC");
  });

  it("a read that never ends holds the next Favorite for one timeout, and a rename not at all", async () => {
    vi.useFakeTimers();
    const t = await setup(["A", "B"]);
    void t.fav("X", 2);
    void t.fav("A", 1);
    void t.store.updateNode("X", { title: "New" }).catch(dropReportedFailure);
    t.fetchSnapshot.mockImplementation(() => new Promise(() => {}));
    await t.answer(0, "lost");
    expect(t.sent()).toEqual(["X2", "update_node"]);
    await vi.advanceTimersByTimeAsync(TIMEOUT);
    expect(t.sent()).toEqual(["X2", "update_node", "A1"]);
  });

  it("a timeout keeps the second waiting for the request and for the read after it", async () => {
    vi.useFakeTimers();
    const t = await setup(["A", "B"]);
    void t.fav("X", 0);
    void t.fav("B", 1);
    await vi.advanceTimersByTimeAsync(TIMEOUT);
    expect(t.calls).toHaveLength(1);
    await t.answer(0);
    expect(t.sent()).toEqual(["X0", "B1"]);
    await t.answer(1);
    expect([t.order().join(""), t.shown(), t.told()]).toEqual(["XBA", "XBA", []]);
  });
});

describe("Trash and the Archive", () => {
  it.each(["trash", "archive"] as const)("%s takes the project and those inside it out in the same moment; a refusal brings them back", async (way) => {
    for (const [sent, left] of [["A", "in,deep"], [P, "A"], ["in", "A"]] as const) {
      const t = await setup(["A", "in", "deep"]);
      const names = () => favoritesOf(t.snapshot.getState().view.nodes.values()).map((n) => n.id).join();
      void t[way](sent);
      expect(names()).toBe(left);
      await t.answer(0, "invalid_target");
      expect(names()).toBe("A,in,deep");
      void t[way](sent);
      await t.answer(1);
      expect([names(), t.order().join()]).toEqual([left, left]);
    }
  });

  it("the Undo of a trash brings no Favorite back", async () => {
    const t = await setup(["A", "in"]);
    void t.trash(P);
    await t.answer(0);
    void t.store.undoTrashNode(P, 5);
    await t.answer(1);
    expect(t.snapshot.getState().view.nodes.has("in")).toBe(true);
    expect(t.shown()).toBe("A");
  });

  it.each([["ok", "ABX"], ["invalid_target", "AFBX"]])("an add queued behind a trash of a Favorite, answered %s, is counted from what is left", async (how, order) => {
    const t = await setup(["A", "F", "B"]);
    void t.trash("F");
    void t.fav("X", { lastOf: 5 });
    expect([t.shown(), t.sent()]).toEqual(["ABX", ["soft_delete_node"]]);
    await t.answer(0, how);
    await t.answer(1);
    expect([t.order().join(""), t.shown()]).toEqual([order, order]);
  });

  it("after a trash whose answer was lost the next place is counted without the project", async () => {
    const t = await setup(["A", "B", "C"]);
    void t.trash("A");
    void t.fav("X", 1);
    await t.answer(0, "kept");
    expect(t.sent()).toEqual(["soft_delete_node", "X1"]);
    await t.answer(1);
    expect(t.order().join("")).toBe("BXC");
  });

  it("waits for a Favorite write that names it or one inside it, in the view, the base or between the two", async () => {
    const view = await setup([]);
    void view.fav("in", 0);
    void view.trash(P);
    expect(view.calls).toHaveLength(1);
    const base = await setup(["in"]);
    void base.fav("in", null);
    void base.trash(P);
    expect(base.calls).toHaveLength(1);
    const between = await setup([]);
    void between.fav("in", 0);
    between.fetchSnapshot.mockImplementation(() => new Promise(() => {}));
    await between.answer(0, "kept");
    void between.trash(P);
    await flush();
    expect(between.calls).toHaveLength(1);
  });

  it("waits too when the Favorite inside is on its way to Trash itself, or into the project", async () => {
    const twice = await setup(["in"]);
    void twice.trash("in");
    void twice.trash(P);
    expect(twice.sent()).toEqual(["soft_delete_node"]);
    const moved = await setup(["A"]);
    void moved.fav("B", 0);
    void moved.store.updateNode("A", { parentId: P }).catch(dropReportedFailure);
    void moved.trash(P);
    expect(moved.sent()).toEqual(["B0", "update_node"]);
  });

  it("while the view shows a loop of parents, other edits and a trash are still sent", async () => {
    const t = await setup(["in"]);
    void t.fav("A", 0);
    void t.store.updateNode(P, { parentId: P }).catch(dropReportedFailure);
    void t.store.updateNode("C", { title: "New" }).catch(dropReportedFailure);
    void t.trash("D");
    await flush();
    expect(t.sent()).toEqual(["A0", "update_node", "update_node", "soft_delete_node"]);
  });

  it("a loop that stays in the base, after a lost answer until the read, stops no search, trash or pull", async () => {
    vi.useFakeTimers();
    const t = await setup(["A"]);
    const edit = (id: string, patch: object, options?: object) => void t.store.updateNode(id, patch, options as never).catch(dropReportedFailure);
    edit(Q, { parentId: null });
    edit(P, { parentId: Q });
    let finish = () => {};
    t.fetchSnapshot.mockImplementationOnce(() => new Promise((resolve) => (finish = () => resolve(t.read()))));
    await t.answer(0, "kept");
    await t.answer(1);
    const base = t.snapshot.getBase().nodes;
    expect([base.get(P)?.parentId, base.get(Q)?.parentId, t.snapshot.getState().pending]).toEqual([Q, P, []]);
    expect((await t.store.searchAll("deep"))[0]).toMatchObject({ parentPath: expect.arrayContaining(["in"]) });
    void t.trash("B");
    expect(t.sent().at(-1)).toBe("soft_delete_node");
    finish();
    await flush();
    expect(t.snapshot.getBase().nodes.get(Q)?.parentId).toBeNull();
  });

  it("nor does it stop the verdict of a lost pull", async () => {
    const t = await setup([]);
    const day = 1_800_000_000_000;
    t.elsewhere("update_node", { p_id: Q, p_changes: { parent_id: null } });
    // The read after the lost answer brings a loop beside the project that pulled.
    const held = t.read();
    held.nodes = held.nodes.map((row) => (row.id === P ? { ...row, parent_id: Q } : row.id === Q ? { ...row, parent_id: P, deadline: day + 9, deadline_all_day: false } : row.id === "A" ? { ...row, deadline: day, deadline_all_day: false } : row));
    t.fetchSnapshot.mockImplementation(async () => held);
    const saved = t.store.updateNode("A", { deadline: day, deadlineAllDay: false }, { pull: { nodes: [{ id: Q, deadline: day, deadlineAllDay: false }] } }).catch((error: unknown) => error);
    await t.answer(0, "lost");
    expect(await saved).toMatchObject({ kept: true });
  });

  it("the Undo of a restore goes in turn when it takes a Favorite along, itself or a project above it", async () => {
    for (const ids of [[Q], [Q, P]]) {
      const t = await setup(["A", ids.at(-1)!, "B"]);
      void t.fav("C", 0);
      void t.undoRestore(...ids);
      void t.fav("D", 2);
      await flush();
      expect(t.sent(), ids.join()).toEqual(["C0"]);
      await t.answer(0);
      expect(t.sent(), ids.join()).toEqual(["C0", "undo_restore"]);
      await t.answer(1);
      await t.answer(2);
      expect([t.shown(), t.order().join(""), t.told()], ids.join()).toEqual(["CADB", "CADB", []]);
    }
  });

  it("after the lost answer of such an Undo the next place waits for the read", async () => {
    const t = await setup([Q, "A", "B"]);
    void t.undoRestore(Q);
    void t.fav("C", { lastOf: 5 });
    await flush();
    let read: (rows: unknown) => void = () => {};
    t.fetchSnapshot.mockImplementationOnce(() => new Promise((resolve) => { read = resolve; }));
    await t.answer(0, "kept");
    expect(t.sent()).toEqual(["undo_restore"]);
    read(t.read());
    await flush();
    expect(t.sent()).toEqual(["undo_restore", "C2"]);
    await t.answer(1);
    expect(t.order().join("")).toBe("ABC");
  });

  it("the Undo of a restore that takes no Favorite along waits for none", async () => {
    const t = await setup(["A", "B"]);
    void t.fav("C", 0);
    void t.undoRestore(Q);
    await flush();
    expect(t.sent()).toEqual(["C0", "undo_restore"]);
  });

  it("does not wait when it takes no Favorite along", async () => {
    const t = await setup(["A"]);
    void t.fav("B", 0);
    void t.trash("C");
    expect(t.calls).toHaveLength(2);
  });
});
