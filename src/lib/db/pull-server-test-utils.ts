import { vi } from "vitest";
import { baseEntities } from "@/lib/db/boundary-cases";
import { bitToRow, chunkToRow, nodeToRow } from "@/lib/db/row-mapping";
import type { Bit, Chunk, Node } from "@/lib/db/schema";
import { SnapshotStore, type Envelope } from "@/lib/db/snapshot-store";
import type { GriddoSupabaseClient } from "@/lib/db/supabase-client";
import { createSupabaseStore } from "@/lib/db/supabase-store";
import type { WriteFailure } from "@/lib/db/write-failure";
import { isDeadlineAfter } from "@/lib/utils/deadline";

// A server that pulls what the request really names, behind the real store: for the store's own tests and for those
// of the windows that send a pull. Its commit and its answer are separate steps: a refetch or another tab can come
// between them.

const USER = "00000000-0000-4000-8000-0000000000aa";
const uuid = (n: number) => `00000000-0000-4000-8000-${String(n).padStart(12, "0")}`;
export const [ITEM, SUB, TASK, STEP, OTHER] = [1, 2, 3, 4, 5].map(uuid);
export const day = (n: number) => new Date(2027, 0, n).getTime();

export type Table = "nodes" | "bits" | "chunks";
export type ServerRow = Record<string, unknown> & { id: string };
type Args = { p_id: string; p_changes?: Record<string, unknown>; p_pull?: Partial<Record<Table, ServerRow[]>>; p_extend_parent?: boolean };
type RpcResult = { data: unknown; error: { message: string } | null; status: number };
type Request = { name: string; args: Args; commit: () => Envelope; answer: () => void; lose: () => void };
const TABLE: Record<string, Table> = { update_node: "nodes", update_bit: "bits", update_chunk: "chunks", soft_delete_bit: "bits" };

export async function setup(options: { requestTimeoutMs?: number; offline?: () => boolean } = {}) {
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
    const values = name === "soft_delete_bit" ? { deleted_at: 9 } : args.p_changes!;
    // Hook 2: a date or a project that the call really changes is held to the project it is in then. A project's
    // call that leaves the argument out is not.
    const next = { ...row, ...values } as ServerRow;
    const isJudged = own !== "chunks" && (own === "bits" || args.p_extend_parent !== undefined) &&
      ["deadline", "deadline_all_day", "parent_id"].some((field) => next[field] !== row[field]);
    const above = isJudged ? rows.nodes.get(next.parent_id as string) : undefined;
    const isLate = above !== undefined && above.deadline !== null && next.deadline !== null &&
      isDeadlineAfter(next.deadline as number, next.deadline_all_day as boolean, above.deadline as number, above.deadline_all_day as boolean);
    if (isLate && !args.p_extend_parent) {
      return { status: "rejected", result: null, changes: { nodes: { upserted: [above], deleted: [] } }, rejection: { code: "deadline_exceeds_parent", table: "nodes" } } as unknown as Envelope;
    }
    // A step's date is held to its task's.
    const taskOf = own === "chunks" && next.time !== null && (next.time !== row.time || next.time_all_day !== row.time_all_day) ? rows.bits.get(row.parent_id as string) : undefined;
    if (taskOf && taskOf.deadline !== null && !args.p_extend_parent && isDeadlineAfter(next.time as number, next.time_all_day as boolean, taskOf.deadline as number, taskOf.deadline_all_day as boolean)) {
      return { status: "rejected", result: null, changes: { bits: { upserted: [taskOf], deleted: [] } }, rejection: { code: "deadline_exceeds_parent", table: "bits" } } as unknown as Envelope;
    }
    const item: ServerRow = put(own, row, values);
    changed[own].push(item);
    const project = isLate ? above : undefined;
    if (project) changed.nodes.push(put("nodes", project, { deadline: item.deadline, deadline_all_day: item.deadline_all_day }));
    const task = own === "chunks" && args.p_extend_parent ? rows.bits.get(item.parent_id as string) : undefined;
    if (task && task.deadline !== null && item.time !== null &&
      isDeadlineAfter(item.time as number, item.time_all_day as boolean, task.deadline as number, task.deadline_all_day as boolean)) {
      changed.bits.push(put("bits", task, { deadline: item.time, deadline_all_day: item.time_all_day }));
    }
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
