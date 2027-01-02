import "@testing-library/jest-dom/vitest";
import { act, cleanup, renderHook } from "@testing-library/react";
import type { ReactNode } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { bitToRow, chunkToRow, nodeToRow, scratchBreakdownToRow } from "@/lib/db/row-mapping";
import { baseEntities } from "@/lib/db/boundary-cases";
import type { DataStore } from "@/lib/db/datastore";
import { SnapshotStore } from "@/lib/db/snapshot-store";
import { createSupabaseStore } from "@/lib/db/supabase-store";
import { allDay, bit, chunk, june, node, timed } from "@/lib/utils/calendar-rows.fixture";
import type { Bit, Chunk, Node } from "@/types";

// Over the real store: each fetch makes every row a new object, as in the app at each look at the tab.

const current = vi.hoisted(() => ({ store: null as unknown }));
vi.mock("@/lib/db/datastore", () => ({
  liveRead: (read: (store: DataStore) => Promise<unknown>) => (current.store as DataStore).liveRead(read),
}));

const { dropWaitingDue, showTask, unshowTask, waitingDues } = await import("@/hooks/waiting-due");
const { stepQueue } = await import("@/lib/step-queue");
const { CalendarDataProvider, useCalendarData } = await import("@/hooks/use-calendar-data");

const USER = "00000000-0000-4000-8000-0000000000aa";
type Account = { nodes: Node[]; bits: Bit[]; chunks: Chunk[]; ideaRow?: string };
let account: Account;
let snapshot: SnapshotStore;

const fetched = () => ({
  nodes: account.nodes.map((row) => nodeToRow(row, USER)),
  bits: account.bits.map((row) => bitToRow(row, USER)),
  chunks: account.chunks.map((row) => chunkToRow(row, USER)),
  scratch_breakdowns: account.ideaRow ? [scratchBreakdownToRow({ ...baseEntities.scratchBreakdown, content: account.ideaRow }, USER)] : [],
  staged_candidates: [],
});
const settle = () => act(async () => void (await vi.advanceTimersByTimeAsync(0)));
const fetchAgain = async () => {
  await act(async () => void (await snapshot.refetch()));
  await settle();
};
async function mount(rows: Partial<Account>) {
  account = { nodes: [], bits: [], chunks: [], ...rows };
  snapshot = new SnapshotStore({ fetchSnapshot: async () => fetched() });
  current.store = createSupabaseStore(snapshot);
  const view = renderHook(() => useCalendarData(), { wrapper: ({ children }: { children: ReactNode }) => <CalendarDataProvider>{children}</CalendarDataProvider> });
  const before = view.result.current;
  await act(async () => void (await snapshot.load()));
  await settle();
  return { ...view, before };
}
const ids = (items: readonly { id: string }[]) => items.map(({ id }) => id);

beforeEach(() => {
  vi.useFakeTimers();
  vi.setSystemTime(june(10, 9));
});
afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

describe("useCalendarData", () => {
  it("is loading and empty until the account is there", async () => {
    const { before, result } = await mount({ nodes: [node("p")] });
    expect([before.isLoading, before.rows.nodes]).toEqual([true, []]);
    expect([result.current.isLoading, ids(result.current.rows.nodes)]).toEqual([false, ["p"]]);
  });

  it("gives the days, the list and the colours without ideas and built-in Nodes", async () => {
    const { result } = await mount({
      nodes: [node("inbox", { systemRole: "inbox", ...allDay(10) }), node("p", { color: "red", ...allDay(12) })],
      bits: [bit("idea", "inbox", allDay(10)), bit("t", "p", allDay(11))],
      chunks: [chunk("of-idea", "idea", { time: june(10) }), chunk("s", "t", { time: june(11, 9) })],
    });
    const { days, list, colorMap, nodeMap, bitMap } = result.current;
    expect(Object.fromEntries([...days].map(([day, items]) => [day, ids(items)]))).toEqual({ "2026-06-11": ["t", "s"], "2026-06-12": ["p"] });
    expect([ids(list.tasks), ids(list.steps.get("t")!)]).toEqual([["t"], ["s"]]);
    expect([...colorMap]).toEqual([["p", "red"], ["t", "red"], ["s", "red"]]);
    expect([nodeMap.has("inbox"), bitMap.has("idea")]).toEqual([false, false]);
  });

  it("keeps everything when a fetch brings the same rows, or only an idea changed", async () => {
    const inbox = node("inbox", { systemRole: "inbox" });
    const { result } = await mount({ nodes: [node("p"), inbox], bits: [bit("t", "p", allDay(11)), bit("idea", "inbox")], chunks: [chunk("s", "t")] });
    const first = result.current;
    await fetchAgain();
    expect(result.current).toBe(first);
    account = { ...account, nodes: [node("p"), { ...inbox, mtime: 9 }], bits: [account.bits[0], bit("idea", "inbox", { title: "New", version: 2 })], ideaRow: "a line" };
    await fetchAgain();
    expect(result.current).toBe(first);
    account = { ...account, chunks: [chunk("s", "t", { title: "Renamed" })] };
    await fetchAgain();
    expect(result.current.list.steps.get("t")![0].title).toBe("Renamed");
  });

  it("shows a date at once, before the answer", async () => {
    const { result } = await mount({ nodes: [node("p")], bits: [bit("t", "p", allDay(11))], chunks: [chunk("s", "t")] });
    act(() => {
      void snapshot.write({ effect: { kind: "patch", table: "bits", id: "t", patch: { deadline: june(14) } }, send: () => new Promise(() => {}) });
      void snapshot.write({ effect: { kind: "patch", table: "chunks", id: "s", patch: { time: june(13) } }, send: () => new Promise(() => {}) });
    });
    await settle();
    expect([...result.current.days.keys()].toSorted()).toEqual(["2026-06-13", "2026-06-14"]);
  });

  it("moves a task and a project to what is past when their time comes, with nothing read again", async () => {
    const { result } = await mount({ nodes: [node("p", timed(10, 11))], bits: [bit("t", "p", timed(10, 10)), bit("d", "p", allDay(10)), bit("next", "p", allDay(11))] });
    const past = () => ids(result.current.list.past);
    const until = (time: number) => {
      while (Date.now() < time) act(() => void vi.advanceTimersByTime(Math.min(3_600_000, time - Date.now())));
    };
    const { days } = result.current;
    expect(past()).toEqual([]);
    until(june(10, 10));
    expect(past()).toEqual([]);
    until(june(10, 10) + 1);
    expect([past(), ids(result.current.list.tasks)]).toEqual([["t"], ["d", "next"]]);
    until(june(10, 11) + 1);
    expect(past()).toEqual(["t", "p"]);
    until(june(11) - 1);
    expect(past()).toEqual(["t", "p"]);
    until(june(11));
    expect([past(), ids(result.current.list.tasks)]).toEqual([["t", "p", "d"], ["next"]]);
    expect(result.current.days).toBe(days);
  });

  it("makes nothing again at a look at the tab at which nothing has passed", async () => {
    const { result } = await mount({ nodes: [node("p")], bits: [bit("t", "p", timed(10, 15))] });
    const first = result.current;
    vi.setSystemTime(june(10, 13));
    act(() => void window.dispatchEvent(new Event("focus")));
    expect(result.current).toBe(first);
  });

  it("stops reading and waiting when the Calendar is left", async () => {
    const { unmount } = await mount({ nodes: [node("p")], bits: [bit("t", "p", timed(10, 15))] });
    unmount();
    expect(vi.getTimerCount()).toBe(0);
    const read = vi.spyOn(current.store as DataStore, "getCalendarItems");
    await fetchAgain();
    expect(read).not.toHaveBeenCalled();
  });
});

describe("a date that is chosen and not stored yet", () => {
  const rows = () => ({ nodes: [node("site")], bits: [bit("copy", "site", allDay(10)), bit("seo", "site", allDay(11))], chunks: [chunk("review", "copy", { time: june(10), timeAllDay: true })] });
  const keysOf = (days: Map<string, { id: string }[]>, id: string) => [...days].filter(([, items]) => items.some((item) => item.id === id)).map(([key]) => key);

  it("shows a task on its new day and in its new place in the list, with the stored rows beside it", async () => {
    const { result } = await mount(rows());
    const before = result.current;
    const due = allDay(12);
    act(() => showTask("copy", due));
    expect(keysOf(result.current.days, "copy")).toEqual(["2026-06-12"]);
    expect(ids(result.current.rows.bits)).toEqual(["seo", "copy"]);
    expect(result.current.stored).toBe(before.stored);
    // The end of an older date leaves a newer one.
    const newer = allDay(13);
    act(() => showTask("copy", newer));
    act(() => unshowTask("copy", due));
    expect(keysOf(result.current.days, "copy")).toEqual(["2026-06-13"]);
    act(() => unshowTask("copy", newer));
    expect(result.current.rows).toBe(before.rows);
  });

  it("shows a step of any task while its queue has it, its window never opened", async () => {
    const { result } = await mount(rows());
    const before = result.current;
    const queue = stepQueue("copy");
    const release = queue.hold();
    act(() => queue.give(queue.choose("review"), { due: allDay(14), takesPlace: true, read: async () => account.chunks, write: async () => {}, check: () => new Promise(() => {}) }));
    expect(keysOf(result.current.days, "review")).toEqual(["2026-06-14"]);
    act(() => queue.takeBack("review"));
    expect(result.current.rows).toBe(before.rows);
    release();
  });

  it("is ended by the × of the task, which then clears it", async () => {
    const { result } = await mount(rows());
    act(() => showTask("copy", allDay(12)));
    waitingDues.set("copy", { due: allDay(12), sent: Promise.resolve(false) });
    act(() => dropWaitingDue("copy"));
    expect([waitingDues.has("copy"), ...keysOf(result.current.days, "copy")]).toEqual([false, "2026-06-10"]);
  });
});
