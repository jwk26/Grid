import { vi } from "vitest";
import { baseEntities } from "@/lib/db/boundary-cases";
import { bitToRow, chunkToRow, nodeToRow } from "@/lib/db/row-mapping";
import type { Chunk } from "@/lib/db/schema";
import { SnapshotStore, type Envelope } from "@/lib/db/snapshot-store";
import type { GriddoSupabaseClient } from "@/lib/db/supabase-client";
import { createSupabaseStore } from "@/lib/db/supabase-store";
import { orderAfter } from "@/lib/utils/step-place";

// A server with one task and its steps, behind the real store: for the tests of a step's place (`updateChunk()`) and of
// the queue that sends it. It goes by the arguments that it really gets, and its commit and its answer are two steps.
// The real function is met in supabase/tests/supabase-store.db.test.ts. It needs fake timers.

export const USER = "00000000-0000-4000-8000-0000000000aa";
export const uuid = (n: number) => `00000000-0000-4000-8000-${String(n).padStart(12, "0")}`;
export const NODE = uuid(1);
export const BIT = uuid(2);
export const [A, B, C, GONE] = [11, 12, 13, 99].map(uuid);
const NAME: Record<string, string> = { [A]: "a", [B]: "b", [C]: "c", [uuid(14)]: "d" };

export type RpcResult = { data: unknown; error: { message: string } | null; status: number };
type Args = { p_id: string; p_changes: { time?: number | null; time_all_day?: boolean; description?: string }; p_values?: { title: string; order: number }; p_place?: { after: string | null }; p_chunk_ids?: string[] };
export const LOST: RpcResult = { data: null, error: { message: "Failed to fetch" }, status: 0 };
export const BOOM: RpcResult = { data: null, error: { message: "boom" }, status: 400 };

export async function stepServer(options: { orders?: number[]; offline?: boolean; days?: (number | null)[] } = {}) {
  const orders = options.orders ?? [0, 1, 2];
  const days = options.days ?? [25, 27, 31];
  let stored: Chunk[] = days.map((time, n) => ({ ...baseEntities.chunk, id: uuid(11 + n), parentId: BIT, time, timeAllDay: false, order: orders[n] }));
  // Another tab made a project of the task: the task and its steps are gone.
  let isProject = false;
  const project = nodeToRow({ ...baseEntities.node, id: NODE }, USER);
  const task = bitToRow({ ...baseEntities.bit, id: BIT, parentId: NODE } as never, USER);
  const listed = () => stored.toSorted((a, b) => a.order - b.order || (a.id < b.id ? -1 : 1));
  const row = (chunk: Chunk) => chunkToRow(chunk, USER);
  const refused = (code: string): Envelope => ({ status: "rejected", result: null, changes: {}, rejection: { code } });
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
    if (name === "create_chunk") {
      const { title, order } = args.p_values!;
      stored = [...stored, { ...baseEntities.chunk, id: args.p_id, title, order, parentId: BIT, time: null, timeAllDay: false }];
      written.add(args.p_id);
    }
    // Both as the real functions: an order names every step, and a date needs its step.
    if (name === "reorder_chunks" && (args.p_chunk_ids!.length !== stored.length || stored.some(({ id }) => !args.p_chunk_ids!.includes(id)))) return refused("invalid_input");
    if (name === "update_chunk" && !stored.some(({ id }) => id === args.p_id)) return refused("not_found");
    if (name === "reorder_chunks") numbered(args.p_chunk_ids!).forEach((id) => written.add(id));
    if (name === "update_chunk") {
      const { time, time_all_day } = args.p_changes;
      stored = stored.map((chunk) => (chunk.id === args.p_id ? { ...chunk, time: time === undefined ? chunk.time : time, timeAllDay: time_all_day ?? chunk.timeAllDay } : chunk));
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
  /** A new step goes by its title. */
  const nameOf = (id: string) => NAME[id] ?? stored.find((step) => step.id === id)?.title ?? id;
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
    sent: () => requests.map(({ name, args }) => (name === "update_chunk" ? `${nameOf(args.p_id)}${args.p_changes.time ?? ""}${args.p_place ? ` after ${args.p_place.after === null ? "none" : nameOf(args.p_place.after)}` : ""}` : name)),
    list: listed,
    server: () => listed().map(({ id, title, time }) => `${NAME[id] ?? title}${time ?? ""}`).join(" "),
    change: (to: (chunks: Chunk[]) => Chunk[]) => void (stored = to(stored)),
    /** "a25 c26 b27", and the places when they are not 0, 1, 2 …. */
    shown: async () => {
      const steps = await store.getChunks(BIT);
      const text = steps.map(({ id, title, time }) => `${NAME[id] ?? title}${time ?? ""}`).join(" ");
      return steps.every(({ order }, n) => order === n) ? text : `${text} at ${steps.map(({ order }) => order).join(",")}`;
    },
    /** Its end as a value: `null` when it was saved. */
    save: (id: string, time: number, after: string | null | undefined, more: { report?: false; extendParent?: boolean } = {}) =>
      store.updateChunk(id, { time }, { ...more, ...(after === undefined ? {} : { place: { after } }) }).then(() => null, (error: unknown) => error),
  };
}
