import { renderHook } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { ItemChanges } from "@/components/item-window/item-form";
import { day, ITEM, OTHER, setup, STEP, SUB, TASK, type Table } from "@/lib/db/pull-server-test-utils";
import { isReportedFailure } from "@/lib/db/write-failure";
import { agree } from "@/lib/utils/deadline-question";
import { listPull, type PullRow } from "@/lib/utils/pull-deadlines";
import { readInside } from "@/lib/utils/read-inside";
import { useLocaleStore } from "@/stores/locale-store";
import { useEditItem, type EditRequest } from "./use-edit-item";

// An edit window's save with what it pulls and with its parent's deadline, through the real store to a server that
// counts requests (SPEC The pulling window, Saving; Editing). ITEM is due on 27, SUB in it on 23, TASK in it on 22, and
// STEP of TASK on 20.

type Server = Awaited<ReturnType<typeof setup>>;
let server: Server;
const offline = vi.hoisted(() => ({ is: false }));
const reportOfflineWrite = vi.hoisted(() => vi.fn());
const showMovedToast = vi.hoisted(() => vi.fn());
vi.mock("@/lib/db/datastore", () => ({ getDataStore: async () => server.store }));
vi.mock("@/lib/auth/session", () => ({ getSessionController: () => ({ store: server.snapshot }) }));
vi.mock("@/lib/db/connection", () => ({ getConnectionMonitor: () => ({ isOffline: () => offline.is }) }));
vi.mock("@/lib/feedback/offline-write", () => ({ reportOfflineWrite }));
vi.mock("@/lib/feedback/create-toast", () => ({ showMovedToast }));
vi.mock("@/hooks/use-open-item", () => ({ useOpenItem: () => vi.fn() }));
vi.mock("@/hooks/use-move-to-trash", () => ({ useMoveToTrash: () => vi.fn() }));

const on = (n: number) => ({ deadline: day(n), deadlineAllDay: true });
const row = (n: number) => ({ deadline: day(n), deadline_all_day: true });
const ticks = async () => {
  for (let tick = 0; tick < 40; tick += 1) await Promise.resolve();
};
const start = (request: EditRequest) => renderHook(() => useEditItem()).result.current.save(request);
/** The save, answered as soon as it is sent. */
async function save(request: EditRequest) {
  const outcome = start(request);
  await ticks();
  server.requests.at(-1)?.answer();
  return outcome;
}
const elsewhere = (table: Table, id: string, values: object) => server.elsewhere(table, id, values as never);
const args = () => server.requests.map(({ args }) => args);
/** What the window lists for the new date, as the account is now. */
async function listed(kind: "node" | "bit", id: string, date: number, before: number): Promise<PullRow[]> {
  const rows = await readInside(server.store, { kind, id });
  return listPull({ table: kind === "node" ? "nodes" : "bits", id }, { before: on(before), due: on(date), rows });
}

beforeEach(async () => {
  vi.clearAllMocks();
  offline.is = false;
  useLocaleStore.setState({ language: "ko" });
  server = await setup();
});

describe("what goes along", () => {
  it("is in the one call that also has the title and the date", async () => {
    const rows = await listed("node", ITEM, 10, 27);
    expect(rows.map(({ id }) => id)).toEqual([TASK, STEP, SUB]);
    expect(await save({ kind: "node", id: ITEM, changes: { title: "이사 2", ...on(10) }, pull: { due: on(10), rows } })).toEqual({ outcome: "saved" });
    expect(args()).toHaveLength(1);
    expect(args()[0]).toMatchObject({ p_changes: { title: "이사 2", ...row(10) }, p_pull: { nodes: [{ id: SUB, ...row(10) }], bits: [{ id: TASK, ...row(10) }], chunks: [{ id: STEP, time: day(10), time_all_day: true }] } });
    expect(server.shown()).toEqual({ item: day(10), sub: day(10), task: day(10), step: day(10) });
  });
  it("is the steps alone of a task", async () => {
    const rows = await listed("bit", TASK, 10, 22);
    expect(await save({ kind: "bit", id: TASK, changes: on(10), pull: { due: on(10), rows } })).toEqual({ outcome: "saved" });
    expect(args()[0].p_pull).toEqual({ chunks: [{ id: STEP, time: day(10), time_all_day: true }] });
  });
  it("is nothing when the item was moved alone", async () => {
    await save({ kind: "node", id: ITEM, changes: on(10), pull: { due: on(10), rows: [] } });
    expect(args()[0]).not.toHaveProperty("p_pull");
    expect(server.shown()).toMatchObject({ item: day(10), task: day(22) });
  });
  it("names the item's date also when another tab gave it the same one", async () => {
    const rows = await listed("node", ITEM, 10, 27);
    elsewhere("nodes", ITEM, row(10));
    await server.snapshot.refetch();
    expect(await save({ kind: "node", id: ITEM, changes: {}, pull: { due: on(10), rows } })).toEqual({ outcome: "saved" });
    expect(args()).toHaveLength(1);
    expect(args()[0].p_changes).toEqual(row(10));
    expect(server.shown().task).toBe(day(10));
  });
  it("leaves out what another tab moved, finished or took away since, with what is inside it", async () => {
    const rows = await listed("node", ITEM, 10, 27);
    elsewhere("bits", TASK, row(21));
    elsewhere("nodes", SUB, { deleted_at: 5 });
    await server.snapshot.refetch();
    await save({ kind: "node", id: ITEM, changes: { title: "이사 2", ...on(10) }, pull: { due: on(10), rows } });
    expect(args()[0]).not.toHaveProperty("p_pull");
    expect(args()[0].p_changes).toMatchObject({ title: "이사 2", ...row(10) });
  });
  it("writes nothing when nothing of it is left and nothing else was changed", async () => {
    const rows = await listed("node", ITEM, 10, 27);
    elsewhere("nodes", ITEM, row(10));
    for (const [table, id] of [["bits", TASK], ["nodes", SUB]] as const) elsewhere(table, id, row(9));
    await server.snapshot.refetch();
    expect(await start({ kind: "node", id: ITEM, changes: {}, pull: { due: on(10), rows } })).toEqual({ outcome: "saved" });
    expect(args()).toEqual([]);
  });
  it("comes back with everything else when the save is refused", async () => {
    const rows = await listed("node", ITEM, 10, 27);
    server.refusal.current = { status: "rejected", result: null, changes: {}, rejection: { code: "invalid_input" } } as never;
    expect(await save({ kind: "node", id: ITEM, changes: { title: "이사 2", ...on(10) }, pull: { due: on(10), rows } })).toMatchObject({ outcome: "refused" });
    expect(server.shown()).toEqual({ item: day(27), sub: day(23), task: day(22), step: day(20) });
  });
});

describe("a save that moves the project's deadline too", () => {
  /** The user agreed that ITEM may go to `date`. */
  const agreed = (date: number, parentId = ITEM) => agree(on(date), { id: parentId, ...on(27) })!;
  const node = (id: string, values: object) => server.rows.nodes.set(id, { ...server.rows.nodes.get(SUB)!, id, title: "여행", parent_id: null, level: 0, ...values });

  it("sends both dates in one call, after it read the account again", async () => {
    server.fetchSnapshot.mockClear();
    expect(await save({ kind: "bit", id: TASK, changes: on(30), agreement: agreed(30) })).toEqual({ outcome: "saved" });
    expect(server.fetchSnapshot).toHaveBeenCalledOnce();
    expect(args()).toMatchObject([{ p_changes: row(30), p_extend_parent: true }]);
    expect(server.shown()).toMatchObject({ item: day(30), task: day(30) });
  });
  it("does not read it for a save that leaves the project alone", async () => {
    server.fetchSnapshot.mockClear();
    await save({ kind: "bit", id: TASK, changes: { title: "우유" } });
    expect(server.fetchSnapshot).not.toHaveBeenCalled();
  });
  it("sends a task's own date with a new project, no later than the question showed", async () => {
    node(OTHER, row(15));
    await server.snapshot.refetch();
    expect(await save({ kind: "bit", id: TASK, changes: { parentId: OTHER }, agreement: agreed(22, OTHER) })).toEqual({ outcome: "saved" });
    expect(args()).toMatchObject([{ p_changes: { parent_id: OTHER, ...row(22) }, p_extend_parent: true }]);
    expect(server.rows.nodes.get(OTHER)!.deadline).toBe(day(22));
  });
  it("asks again when another device made the task later, which this tab did not know", async () => {
    node(OTHER, row(15));
    await server.snapshot.refetch();
    elsewhere("bits", TASK, row(25));
    expect(await start({ kind: "bit", id: TASK, changes: { parentId: OTHER }, agreement: agreed(22, OTHER) })).toEqual({ outcome: "ask" });
    expect(args()).toEqual([]);
  });
  it("does not carry a yes to another project that the task is in by now", async () => {
    node(OTHER, row(25));
    elsewhere("bits", TASK, { parent_id: OTHER });
    expect(await start({ kind: "bit", id: TASK, changes: on(30), agreement: agreed(30) })).toEqual({ outcome: "ask" });
    expect(args()).toEqual([]);
  });
  it.each([["in Trash", { deleted_at: 5 }], ["in Archive", { archived_at: 5 }]])("sends nothing for an item that is %s by now", async (_, values) => {
    elsewhere("bits", TASK, values);
    expect(await start({ kind: "bit", id: TASK, changes: on(30), agreement: agreed(30) })).toMatchObject({ outcome: "refused" });
    expect(args()).toEqual([]);
  });
  it("leaves the project alone when it moved out of the way meanwhile", async () => {
    elsewhere("nodes", ITEM, row(31));
    await save({ kind: "bit", id: TASK, changes: on(30), agreement: agreed(30) });
    expect(args()).toMatchObject([{ p_changes: row(30), p_extend_parent: false }]);
    expect(server.shown().item).toBe(day(31));
  });
  it("sends nothing when the account cannot be read, with the offline toast when that is why", async () => {
    server.fetchSnapshot.mockRejectedValue(new Error("network"));
    const request: EditRequest = { kind: "bit", id: TASK, changes: on(30), agreement: agreed(30) };
    const failed = await start(request);
    expect(failed).toMatchObject({ outcome: "refused" });
    expect(isReportedFailure((failed as { error: unknown }).error)).toBe(false);
    expect(reportOfflineWrite).not.toHaveBeenCalled();
    offline.is = true;
    expect(await start(request)).toMatchObject({ outcome: "refused", error: { name: "WriteOfflineError" } });
    expect(reportOfflineWrite).toHaveBeenCalledExactlyOnceWith("ko");
    expect(args()).toEqual([]);
  });
  it("sends and tells nothing once the account was left while it was read", async () => {
    server.fetchSnapshot.mockImplementationOnce(async () => {
      server.snapshot.reset();
      throw new Error("left");
    });
    const outcome = await start({ kind: "bit", id: TASK, changes: on(30), agreement: agreed(30) });
    expect(outcome).toMatchObject({ outcome: "refused" });
    expect(isReportedFailure((outcome as { error: unknown }).error)).toBe(true);
    expect(args()).toEqual([]);
  });
  it("takes the cell as it is after the read", async () => {
    node(OTHER, row(15));
    await server.snapshot.refetch();
    server.rows.bits.set(STEP, { ...server.rows.bits.get(TASK)!, id: STEP, parent_id: OTHER, x: 9, y: 0 });
    await save({ kind: "bit", id: TASK, changes: { parentId: OTHER }, agreement: agreed(22, OTHER) });
    expect(args()[0].p_changes).toMatchObject({ x: 10, y: 0 });
  });
  it("does not move a task that another device has moved there already", async () => {
    node(OTHER, row(15));
    elsewhere("bits", TASK, { parent_id: OTHER, x: 12, y: 3 });
    const changes: ItemChanges = { title: "우유", parentId: OTHER };
    expect(await save({ kind: "bit", id: TASK, changes, agreement: agreed(22, OTHER) })).toEqual({ outcome: "saved" });
    expect(args()[0].p_changes).not.toHaveProperty("x");
    expect(args()[0].p_changes).not.toHaveProperty("parent_id");
  });
  it("pulls in the same call, by the rows as they were read", async () => {
    const rows = await listed("node", SUB, 10, 23);
    expect(rows).toEqual([]);
    elsewhere("bits", TASK, { parent_id: SUB });
    await server.snapshot.refetch();
    const late = await listed("node", SUB, 21, 23);
    elsewhere("nodes", ITEM, row(20));
    elsewhere("chunks", STEP, { status: "complete" });
    expect(await save({ kind: "node", id: SUB, changes: on(21), agreement: agreed(21), pull: { due: on(21), rows: late } })).toEqual({ outcome: "saved" });
    expect(args()).toMatchObject([{ p_changes: row(21), p_extend_parent: true, p_pull: { bits: [{ id: TASK, ...row(21) }] } }]);
  });
  it("names the project it was agreed to for, when an earlier move into it is still on its way and then refused", async () => {
    node(OTHER, row(28));
    await server.snapshot.refetch();
    void server.store.updateBit(TASK, { parentId: OTHER, x: 3, y: 3 }, { report: false }).catch(() => {});
    await ticks();
    const saving = start({ kind: "bit", id: TASK, changes: on(30), agreement: agreed(30, OTHER) });
    await ticks();
    server.refusal.current = { status: "rejected", result: null, changes: {}, rejection: { code: "cell_taken" } } as never;
    server.requests[0].answer();
    await ticks();
    expect(args()[1]).toMatchObject({ p_changes: { ...row(30), parent_id: OTHER, x: 3, y: 3 }, p_extend_parent: true });
    server.requests[1].answer();
    expect(await saving).toMatchObject({ outcome: "refused" });
    expect(server.shown().item).toBe(day(27));
  });
  it("does not write over a date that was chosen elsewhere after its window was left", async () => {
    let read!: () => void;
    const now = server.fetchSnapshot.getMockImplementation()!;
    server.fetchSnapshot.mockImplementationOnce(() => new Promise((resolve) => (read = () => resolve(now()))));
    const saving = start({ kind: "bit", id: TASK, changes: on(30), agreement: agreed(30), isOpen: () => false });
    await ticks();
    void server.store.updateBit(TASK, on(24), { report: false });
    read();
    expect(await saving).toMatchObject({ outcome: "refused" });
    expect(args()).toMatchObject([{ p_changes: row(24) }]);
  });
  it("goes on after its window was left when nothing it sends was changed", async () => {
    expect(await save({ kind: "bit", id: TASK, changes: on(30), agreement: agreed(30), isOpen: () => false })).toEqual({ outcome: "saved" });
  });
  it("saves the rest when another device moved the task there with a later date", async () => {
    node(OTHER, row(15));
    elsewhere("bits", TASK, { parent_id: OTHER, ...row(25) });
    expect(await save({ kind: "bit", id: TASK, changes: { title: "우유", parentId: OTHER }, agreement: agreed(22, OTHER) })).toEqual({ outcome: "saved" });
    expect(args()).toMatchObject([{ p_changes: { title: "우유" }, p_extend_parent: false }]);
    expect(showMovedToast).not.toHaveBeenCalled();
  });
  it("judges what is pulled by the answered date when the item has it already", async () => {
    node(OTHER, row(15));
    await server.snapshot.refetch();
    elsewhere("bits", TASK, row(18));
    elsewhere("chunks", STEP, { time: day(20) });
    await server.snapshot.refetch();
    const late = listPull({ table: "bits", id: TASK }, { before: on(22), due: on(18), rows: await readInside(server.store, { kind: "bit", id: TASK }) });
    server.elsewhere("bits", TASK, row(25));
    expect(await save({ kind: "bit", id: TASK, changes: { parentId: OTHER }, agreement: agreed(18, OTHER), pull: { due: on(18), rows: late } })).toEqual({ outcome: "saved" });
    expect(args()).toMatchObject([{ p_changes: { parent_id: OTHER, ...row(18) }, p_extend_parent: true, p_pull: { chunks: [{ id: STEP, time: day(18) }] } }]);
  });
  it("leaves an account that is refused to its own screen", async () => {
    vi.spyOn(server.snapshot, "refetch").mockResolvedValueOnce("rejected");
    const outcome = await start({ kind: "bit", id: TASK, changes: on(30), agreement: agreed(30) });
    expect(isReportedFailure((outcome as { error: unknown }).error)).toBe(true);
  });
});
