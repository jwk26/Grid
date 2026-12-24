import { afterEach, describe, expect, it, vi } from "vitest";
import { baseEntities } from "@/lib/db/boundary-cases";
import type { DataStore } from "@/lib/db/datastore";
import { bitFromRow, bitToRow, nodeFromRow, nodeToRow } from "@/lib/db/row-mapping";
import type { Bit, Node } from "@/lib/db/schema";
import { SnapshotStore, type Envelope } from "@/lib/db/snapshot-store";
import type { GriddoSupabaseClient } from "@/lib/db/supabase-client";
import { createSupabaseStore } from "@/lib/db/supabase-store";
import { DeadlineConflictError, WriteOutcomeUnknownError } from "@/lib/db/write-errors";
import type { WriteFailure } from "@/lib/db/write-failure";
import { isDeadlineAfter } from "@/lib/utils/deadline";

// Task 299: the parent's deadline in the same save (SCHEMA Hook 2, "From Phase 63"). The fake
// server extends or refuses by the argument it really gets, so a store that does not send it fails
// here. Its commit and its answer are separate steps: a refetch can come between them.

const USER = "00000000-0000-4000-8000-0000000000aa";
const PARENT = "00000000-0000-4000-8000-000000000001";
const OTHER = "00000000-0000-4000-8000-000000000002";
const CHILD = "00000000-0000-4000-8000-000000000003";
const BIT = "00000000-0000-4000-8000-000000000004";
const NEW = "00000000-0000-4000-8000-000000000005";

const DAY = 86_400_000;
const day = (n: number) => 1_800_000_000_000 + n * DAY;

type RpcResult = { data: unknown; error: { message: string } | null; status: number };
type Args = {
  p_id: string;
  p_values?: Record<string, unknown>;
  p_changes?: Record<string, unknown>;
  p_extend_parent?: boolean;
};
type Request = {
  name: string;
  args: Args;
  commit: () => Envelope;
  answer: () => void;
  lose: () => void;
};
type ServerRow = Record<string, unknown> & { id: string };

function setup(requestTimeoutMs = 1_000) {
  const parentOf = (id: string, deadline: number, x: number): Node =>
    ({ ...baseEntities.node, id, title: id === PARENT ? "Parent" : "Other", level: 0, x, y: 0, deadline, deadlineAllDay: false, version: 1 }) as Node;
  const nodes = new Map<string, ServerRow>();
  const bits = new Map<string, ServerRow>();
  const putNode = (node: Node) => nodes.set(node.id, nodeToRow(node, USER) as never);
  putNode(parentOf(PARENT, day(15), 0));
  putNode(parentOf(OTHER, day(16), 1));
  putNode({ ...baseEntities.node, id: CHILD, title: "Child", parentId: PARENT, level: 1, x: 0, y: 0, deadline: null, deadlineAllDay: false, version: 1 } as Node);
  bits.set(BIT, bitToRow({ ...baseEntities.bit, id: BIT, title: "Bit", parentId: PARENT, x: 1, y: 0, deadline: null, deadlineAllDay: false, version: 1 } as Bit, USER) as never);

  // What the four functions do about the parent's deadline, by their arguments.
  const commit = (name: string, args: Args): Envelope => {
    const table = name.endsWith("_node") ? nodes : bits;
    const key = table === nodes ? "nodes" : "bits";
    const old = table.get(args.p_id);
    const base =
      table === nodes
        ? nodeToRow({ ...baseEntities.node, id: args.p_id, level: 1, version: 0 } as Node, USER)
        : bitToRow({ ...baseEntities.bit, id: args.p_id, version: 0 } as Bit, USER);
    const item = { ...(old ?? base), ...(args.p_values ?? args.p_changes) } as ServerRow;
    item.version = ((old?.version as number | undefined) ?? 0) + 1;
    const parent = nodes.get(item.parent_id as string);
    const changed =
      !old || old.deadline !== item.deadline || old.deadline_all_day !== item.deadline_all_day || old.parent_id !== item.parent_id;
    const looks = name !== "update_node" || args.p_extend_parent !== undefined;
    const past =
      parent !== undefined && item.deadline !== null && parent.deadline !== null && changed && looks &&
      isDeadlineAfter(item.deadline as number, item.deadline_all_day as boolean, parent.deadline as number, parent.deadline_all_day as boolean);
    const change = (upserted: ServerRow[]) => ({ upserted, deleted: [] });
    if (past && args.p_extend_parent !== true) {
      return {
        status: "rejected",
        result: null,
        // The item's present row comes with the parent's, once there is one.
        changes: (key === "nodes"
          ? { nodes: change([...(old ? [old] : []), parent]) }
          : { bits: change(old ? [old] : []), nodes: change([parent]) }) as Envelope["changes"],
        rejection: { code: "deadline_exceeds_parent", table: "nodes" },
      };
    }
    table.set(item.id, item);
    const extended = past
      ? { ...parent, deadline: item.deadline, deadline_all_day: item.deadline_all_day, version: (parent.version as number) + 1 }
      : undefined;
    if (extended) nodes.set(parent!.id, extended);
    const changes = key === "nodes"
      ? { nodes: change([item, ...(extended ? [extended] : [])]) }
      : { bits: change([item]), nodes: change(extended ? [extended] : []) };
    return { status: "applied", result: { id: item.id }, changes: changes as Envelope["changes"] };
  };

  const requests: Request[] = [];
  const rpc = vi.fn(
    (name: string, args: Args) =>
      new Promise<RpcResult>((resolve) => {
        let done: Envelope | null = null;
        const once = () => (done ??= commit(name, args));
        requests.push({
          name,
          args,
          commit: once,
          answer: () => resolve({ data: once(), error: null, status: 200 }),
          lose: () => resolve({ data: null, error: { message: "network" }, status: 0 }),
        });
      }),
  );
  const fetchSnapshot = vi.fn(async () => ({
    nodes: [...nodes.values()],
    bits: [...bits.values()],
    chunks: [],
    scratch_breakdowns: [],
    staged_candidates: [],
  }));
  const snapshot = new SnapshotStore({ fetchSnapshot, requestTimeoutMs });
  const reportFailure = vi.fn<(failure: WriteFailure) => void>();
  const store = createSupabaseStore(snapshot, () => ({ rpc }) as unknown as GriddoSupabaseClient, { reportFailure });
  // Another device changes a row: a Node's date, or an item's title.
  const editRow = (rows: Map<string, ServerRow>, id: string, values: Record<string, unknown>) => {
    const row = rows.get(id)!;
    rows.set(id, { ...row, ...values, version: (row.version as number) + 1 });
  };
  const elsewhere = (id: string, deadline: number) => editRow(nodes, id, { deadline });
  const retitled = (table: "nodes" | "bits", id: string) => editRow(table === "nodes" ? nodes : bits, id, { title: "Elsewhere" });
  return { requests, rpc, store, snapshot, fetchSnapshot, reportFailure, elsewhere, retitled, nodes, bits, view: () => snapshot.getState().view };
}
type Setup = ReturnType<typeof setup>;

const flush = () => new Promise((resolve) => setTimeout(resolve, 0));
const settle = (run: Promise<unknown>) => run.then(() => null, (error: unknown) => error);

type Case = {
  name: string;
  /** With the parent extended, or as a plain save that refuses. */
  run: (store: DataStore, extend: boolean) => Promise<unknown>;
  table: "nodes" | "bits";
  id: string;
  /** The Node whose date the save meets: the new one of a move. */
  parent: string;
  parentDay: number;
  made: boolean;
  told: WriteFailure;
};

const node = { title: "New", color: "hsl(210, 80%, 55%)", icon: "Folder", deadline: day(18), deadlineAllDay: false, parentId: PARENT, level: 1, x: 5, y: 5 };
const bit = { title: "New", description: "", icon: "Box", priority: null, deadline: day(18), deadlineAllDay: false, parentId: PARENT, x: 6, y: 5 };
const move = { parentId: OTHER, x: 3, y: 3, deadline: day(18), deadlineAllDay: false };
const onNode = (extend: boolean) => ({ parentDeadline: extend ? "extend" : "refuse" }) as const;

const cases: Case[] = [
  { name: "a new task", run: (s, extend) => s.createBit(bit, extend ? { id: NEW, extendParent: true } : { id: NEW }), table: "bits", id: NEW, parent: PARENT, parentDay: 15, made: true, told: { kind: "create", title: "New" } },
  { name: "a new project", run: (s, extend) => s.createNode(node, extend ? { id: NEW, extendParent: true } : { id: NEW }), table: "nodes", id: NEW, parent: PARENT, parentDay: 15, made: true, told: { kind: "create", title: "New" } },
  { name: "a task's edit", run: (s, extend) => s.updateBit(BIT, { deadline: day(18) }, extend ? { extendParent: true } : undefined), table: "bits", id: BIT, parent: PARENT, parentDay: 15, made: false, told: { kind: "deadline-extension", title: "Bit" } },
  { name: "a project's edit", run: (s, extend) => s.updateNode(CHILD, { deadline: day(18) }, onNode(extend)), table: "nodes", id: CHILD, parent: PARENT, parentDay: 15, made: false, told: { kind: "deadline-extension", title: "Child" } },
  { name: "a task's move with a date", run: (s, extend) => s.updateBit(BIT, move, extend ? { extendParent: true } : undefined), table: "bits", id: BIT, parent: OTHER, parentDay: 16, made: false, told: { kind: "deadline-extension", title: "Bit" } },
  { name: "a project's move with a date", run: (s, extend) => s.updateNode(CHILD, move, onNode(extend)), table: "nodes", id: CHILD, parent: OTHER, parentDay: 16, made: false, told: { kind: "deadline-extension", title: "Child" } },
];

const itemOf = (t: Setup, c: Case) => t.view()[c.table].get(c.id) as Node | Bit | undefined;
const parentDate = (t: Setup, c: Case) => t.view().nodes.get(c.parent)?.deadline;

function expectBoth(t: Setup, c: Case) {
  expect(itemOf(t, c)).toMatchObject({ deadline: day(18), parentId: c.parent });
  expect(parentDate(t, c)).toBe(day(18));
  expectServer(t);
}
function expectNeither(t: Setup, c: Case, parentDay = c.parentDay) {
  if (c.made) expect(itemOf(t, c)).toBeUndefined();
  else expect(itemOf(t, c)).toMatchObject({ deadline: null, parentId: PARENT });
  expect(parentDate(t, c)).toBe(day(parentDay));
}
function expectServer(t: Setup) {
  const sorted = <T extends { id: string }>(rows: Iterable<T>) => [...rows].sort((a, b) => a.id.localeCompare(b.id));
  expect(sorted(t.view().nodes.values())).toEqual(sorted([...t.nodes.values()].map((row) => nodeFromRow(row as never))));
  expect(sorted(t.view().bits.values())).toEqual(sorted([...t.bits.values()].map((row) => bitFromRow(row as never))));
}

afterEach(() => vi.useRealTimers());

describe.each(cases)("the parent's deadline with $name", (c) => {
  it("one call brings both: the item shows at once, the parent with the answer", async () => {
    const t = setup();
    await t.snapshot.load();
    const saved = c.run(t.store, true);
    await flush();
    expect(itemOf(t, c)).toMatchObject({ deadline: day(18), parentId: c.parent });
    expect(parentDate(t, c)).toBe(day(c.parentDay));
    t.requests[0].answer();
    await saved;
    expectBoth(t, c);
    expect(t.rpc).toHaveBeenCalledTimes(1);
    expect(t.fetchSnapshot).toHaveBeenCalledTimes(1);
    expect(t.reportFailure).not.toHaveBeenCalled();
  });

  it("without the extension it is refused, and the refusal brings the present rows", async () => {
    const t = setup();
    await t.snapshot.load();
    t.elsewhere(c.parent, day(12));
    if (!c.made) t.retitled(c.table, c.id);
    const saved = settle(c.run(t.store, false));
    await flush();
    t.requests[0].answer();
    const error = await saved;
    expect(error).toBeInstanceOf(DeadlineConflictError);
    expect((error as DeadlineConflictError).conflictingIds).toEqual([c.id]);
    expectNeither(t, c, 12);
    expectServer(t);
    expect(t.fetchSnapshot).toHaveBeenCalledTimes(1);
    expect(t.rpc).toHaveBeenCalledTimes(1);
  });

  it("a lost answer to a save that was made keeps both and tells nothing", async () => {
    const t = setup();
    await t.snapshot.load();
    const saved = settle(c.run(t.store, true));
    await flush();
    t.requests[0].commit();
    t.requests[0].lose();
    const error = await saved;
    expect(error).toBeInstanceOf(WriteOutcomeUnknownError);
    expect((error as WriteOutcomeUnknownError).kept).toBe(true);
    expectBoth(t, c);
    expect(t.rpc).toHaveBeenCalledTimes(1);
    expect(t.reportFailure).not.toHaveBeenCalled();
  });

  it("a kept save stays kept when the parent was changed again meanwhile", async () => {
    const t = setup();
    await t.snapshot.load();
    const saved = settle(c.run(t.store, true));
    await flush();
    t.requests[0].commit();
    t.elsewhere(c.parent, day(25));
    t.requests[0].lose();
    expect(((await saved) as WriteOutcomeUnknownError).kept).toBe(true);
    expect(parentDate(t, c)).toBe(day(25));
    expect(t.reportFailure).not.toHaveBeenCalled();
  });

  it("a lost request that was not made leaves both as they were and is told once", async () => {
    const t = setup();
    await t.snapshot.load();
    const saved = settle(c.run(t.store, true));
    await flush();
    t.requests[0].lose();
    expect(((await saved) as WriteOutcomeUnknownError).kept).toBe(false);
    expectNeither(t, c);
    expect(t.rpc).toHaveBeenCalledTimes(1);
    expect(t.reportFailure.mock.calls).toEqual([[c.told]]);
  });

  it("a timeout settles nothing and tells nothing; the late answer's refetch brings both", async () => {
    vi.useFakeTimers();
    const t = setup(1_000);
    await t.snapshot.load();
    const saved = settle(c.run(t.store, true));
    await vi.advanceTimersByTimeAsync(1_000);
    expect(((await saved) as WriteOutcomeUnknownError).kept).toBeNull();
    expectNeither(t, c);
    t.requests[0].answer();
    await vi.advanceTimersByTimeAsync(0);
    expectBoth(t, c);
    expect(t.rpc).toHaveBeenCalledTimes(1);
    expect(t.reportFailure).not.toHaveBeenCalled();
  });

  it("a refetch that read before the save, while it waits, leaves the item shown and the parent as it was", async () => {
    const t = setup();
    await t.snapshot.load();
    const saved = c.run(t.store, true);
    await flush();
    expect(await t.snapshot.refetch()).toBe("applied");
    expect(itemOf(t, c)).toMatchObject({ deadline: day(18), parentId: c.parent });
    expect(parentDate(t, c)).toBe(day(c.parentDay));
    t.requests[0].answer();
    await saved;
    expectBoth(t, c);
  });

  it("a refetch that read after the save shows both, and the older answer does not undo a newer parent", async () => {
    const t = setup();
    await t.snapshot.load();
    const saved = c.run(t.store, true);
    await flush();
    t.requests[0].commit();
    expect(await t.snapshot.refetch()).toBe("applied");
    expect(parentDate(t, c)).toBe(day(18));
    t.elsewhere(c.parent, day(25));
    await t.snapshot.refetch();
    t.requests[0].answer();
    await saved;
    expect(itemOf(t, c)).toMatchObject({ deadline: day(18), parentId: c.parent });
    expect(parentDate(t, c)).toBe(day(25));
    expectServer(t);
  });
});

describe("a project's edit that does not name the parent's deadline", () => {
  it.each([
    ["a date", { deadline: day(18) }, PARENT],
    ["a move with a late date", move, OTHER],
  ] as const)("%s past the parent's is saved, and the parent stays", async (_name, change, parent) => {
    const t = setup();
    await t.snapshot.load();
    const saved = t.store.updateNode(CHILD, change);
    await flush();
    t.requests[0].answer();
    await saved;
    expect(t.view().nodes.get(CHILD)?.deadline).toBe(day(18));
    expect(t.view().nodes.get(parent)?.deadline).toBe(day(parent === PARENT ? 15 : 16));
    expectServer(t);
  });
});
