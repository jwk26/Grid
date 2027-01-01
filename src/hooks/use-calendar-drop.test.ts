import { act, renderHook } from "@testing-library/react";
import type { DragEndEvent } from "@dnd-kit/core";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { useCalendarDrop } from "@/hooks/use-calendar-drop";
import { GridKeyboardSensor, GridMouseSensor, HoldTouchSensor } from "@/lib/dnd-sensors";
import { WriteRejectedError } from "@/lib/db/write-errors";
import { markReported } from "@/lib/db/write-failure";
import { allDay, bit, chunk, june, node, timed } from "@/lib/utils/calendar-rows.fixture";
import { useLocaleStore } from "@/stores/locale-store";

// What a drop on the Calendar sends, asks and says; what it comes to is tested in `calendar-drop.test.ts`.

const store = vi.hoisted(() => ({ updateNode: vi.fn(), updateBit: vi.fn(), updateChunk: vi.fn(), getCalendarItems: vi.fn() }));
const toasts = vi.hoisted(() => ({ showToast: vi.fn(), showToastIn: vi.fn() }));
vi.mock("@/lib/db/datastore", () => ({ getDataStore: () => Promise.resolve(store) }));
vi.mock("@/lib/feedback/toast", () => toasts);

const NONE = { deadline: null, deadlineAllDay: false };
type Date_ = { deadline: number | null; deadlineAllDay: boolean };
type Kind = "node" | "bit" | "chunk";
const KINDS = ["node", "bit", "chunk"] as const;
const IDS = { node: "pages", bit: "copy", chunk: "review" } as const;
const asStep = ({ deadline, deadlineAllDay }: Date_) => ({ time: deadline, timeAllDay: deadlineAllDay });

/** Site holds the project Pages and the task Copy, which holds the step Review. */
function account({ site = NONE, pages = NONE, copy = NONE, review = NONE }: Partial<Record<"site" | "pages" | "copy" | "review", Date_>> = {}) {
  const rows = { nodes: [node("site", site), node("pages", { parentId: "site", ...pages })], bits: [bit("copy", "site", copy)], chunks: [chunk("review", "copy", asStep(review))] };
  store.getCalendarItems.mockResolvedValue(rows);
  return rows;
}
const withDate = (type: Kind, due: Date_) => account({ [IDS[type]]: due });
const writes = () => [...store.updateNode.mock.calls, ...store.updateBit.mock.calls, ...store.updateChunk.mock.calls];
const sent = (type: Kind, due: Date_) => [[IDS[type], type === "chunk" ? asStep(due) : due]];

const LIST = { kind: "calendar-unschedule" };
const dayOf = (day: number) => ({ kind: "calendar-date", timestamp: june(day), dateKey: `2026-06-${day}` });
const event = (type: Kind, over: object | null, place = "pool"): DragEndEvent =>
  ({ active: { id: `${place}:${IDS[type]}`, data: { current: { id: IDS[type], type, title: "Old title" } } }, over: over && { id: "over", data: { current: over } } }) as unknown as DragEndEvent;
const mount = () => renderHook(() => useCalendarDrop()).result;
const drop = (result: ReturnType<typeof mount>, ...args: Parameters<typeof event>) => act(async () => void (await result.current.handleDragEnd(event(...args))));

beforeEach(() => {
  vi.clearAllMocks();
  for (const write of [store.updateNode, store.updateBit, store.updateChunk]) write.mockReset().mockResolvedValue(undefined);
  account();
  useLocaleStore.setState({ language: "ko" });
});

describe("one request for a day", () => {
  it.each(KINDS)("%s: the day itself without a time, and its own time with one", async (type) => {
    const result = mount();
    for (const [stored, due] of [[NONE, allDay(12)], [{ deadline: null, deadlineAllDay: true }, allDay(12)], [allDay(10), allDay(12)], [timed(10, 15), timed(12, 15)]]) {
      withDate(type, stored);
      for (const write of [store.updateNode, store.updateBit, store.updateChunk]) write.mockClear();
      await drop(result, type, dayOf(12));
      expect(writes()).toEqual(sent(type, due));
    }
    expect(result.current.conflictState.open).toBe(false);
    expect(toasts.showToastIn).not.toHaveBeenCalled();
  });

  it.each(KINDS)("%s: none on its own day, and one a day later", async (type) => {
    const result = mount();
    withDate(type, timed(10, 15));
    await drop(result, type, dayOf(10), "placed");
    expect(writes()).toEqual([]);
    await drop(result, type, dayOf(11), "placed");
    expect(writes()).toEqual(sent(type, timed(11, 15)));
  });

  it("sends a task that is later than its project, which the server refuses, until Task 364", async () => {
    account({ site: timed(12, 15) });
    store.updateBit.mockRejectedValue(markReported(new WriteRejectedError("late", { code: "deadline_exceeds_parent" })));
    const result = mount();
    await drop(result, "bit", dayOf(12));
    expect(writes()).toEqual(sent("bit", allDay(12)));
    expect(result.current.conflictState.open).toBe(false);
  });
});

describe("the left list", () => {
  it.each(KINDS)("%s: loses its date when it comes from a day, and keeps it from a pool", async (type) => {
    const result = mount();
    withDate(type, allDay(10));
    for (const place of ["pool", "node-pool"]) await drop(result, type, LIST, place);
    expect(writes()).toEqual([]);
    await drop(result, type, LIST, "placed");
    expect(writes()).toEqual([[IDS[type], type === "chunk" ? { time: null } : NONE]]);
  });
});

describe("a step past its task's deadline", () => {
  it.each([
    ["without a date", NONE, allDay(12)],
    ["with a time", timed(10, 17), timed(12, 17)],
  ])("%s: asks, and yes sends the day and its flag with the task's deadline, once", async (_, review, due) => {
    account({ copy: timed(12, 15), review });
    const result = mount();
    await drop(result, "chunk", dayOf(12));
    expect(writes()).toEqual([]);
    expect(result.current.conflictState).toMatchObject({ open: true, parentDeadline: june(12, 15), parentDeadlineAllDay: false });
    await act(async () => void (await Promise.all([result.current.handleConflictUpdateParent(), result.current.handleConflictUpdateParent()])));
    expect(writes()).toEqual([["review", asStep(due), { extendParent: true }]]);
    expect(result.current.conflictState.open).toBe(false);
  });

  it("writes nothing after no, a late press on yes included", async () => {
    account({ copy: allDay(11) });
    const result = mount();
    await drop(result, "chunk", dayOf(12));
    act(() => result.current.handleConflictKeepChild());
    // It keeps its words while it fades.
    expect(result.current.conflictState).toMatchObject({ open: false, parentDeadline: june(11) });
    await act(async () => void (await result.current.handleConflictUpdateParent()));
    expect(writes()).toEqual([]);
  });

  it("closes no later question with a late answer", async () => {
    let answer!: () => void;
    store.updateChunk.mockReturnValue(new Promise<void>((resolve) => (answer = resolve)));
    account({ copy: allDay(11) });
    const result = mount();
    await drop(result, "chunk", dayOf(12));
    await act(async () => void result.current.handleConflictUpdateParent());
    act(() => result.current.handleConflictKeepChild());
    await drop(result, "chunk", dayOf(13));
    await act(async () => answer());
    expect(result.current.conflictState).toMatchObject({ open: true, pending: { time: june(13) } });
  });

  it.each([
    ["ko", "프로젝트 마감보다 늦어 'review'의 날짜를 옮기지 못했어요"],
    ["en", "Couldn't move the date of 'review' past the project's due date"],
  ] as const)("past its project's too: writes and asks nothing, and says why in the device's language (%s)", async (language, text) => {
    useLocaleStore.setState({ language });
    account({ site: allDay(12), copy: allDay(11) });
    const result = mount();
    await drop(result, "chunk", dayOf(13));
    expect(writes()).toEqual([]);
    expect(result.current.conflictState.open).toBe(false);
    const [said, row, title] = toasts.showToastIn.mock.lastCall!;
    expect([said, row.tone, row.single(title)]).toEqual([language, "failure", text]);
    // A day earlier it is a question and no refusal.
    await drop(result, "chunk", dayOf(12));
    expect(result.current.conflictState.open).toBe(true);
  });
});

describe("what changed during the drag", () => {
  it.each(KINDS)("%s: one that another tab trashed is not written", async (type) => {
    const rows = withDate(type, allDay(10));
    const without = <Row extends { id: string }>(list: Row[]) => list.filter(({ id }) => id !== IDS[type]);
    store.getCalendarItems.mockResolvedValue({ nodes: without(rows.nodes), bits: without(rows.bits), chunks: without(rows.chunks) });
    const result = mount();
    for (const over of [dayOf(12), LIST]) await drop(result, type, over, "placed");
    expect(writes()).toEqual([]);
  });
  it("leaves alone what is in a project on its way to Trash, which the account still shows as there", async () => {
    const rows = account({ copy: allDay(10), review: allDay(10), pages: allDay(10) });
    store.getCalendarItems.mockResolvedValue({ ...rows, nodes: rows.nodes.filter(({ id }) => id !== "site") });
    const result = mount();
    for (const type of KINDS) await drop(result, type, dayOf(12), "placed");
    expect(writes()).toEqual([]);
  });
  it("leaves alone everything once the account was left", async () => {
    store.getCalendarItems.mockResolvedValue({ nodes: [], bits: [], chunks: [] });
    const result = mount();
    for (const type of KINDS) await drop(result, type, dayOf(12), "placed");
    expect(writes()).toEqual([]);
  });
  it("gives a finished task its day all the same", async () => {
    const rows = account({ copy: allDay(10) });
    store.getCalendarItems.mockResolvedValue({ ...rows, bits: [{ ...rows.bits[0], status: "complete" }] });
    await drop(mount(), "bit", dayOf(12));
    expect(writes()).toEqual(sent("bit", allDay(12)));
  });
  it("keeps the time that another tab gave it meanwhile, and judges it by the task it is in by then", async () => {
    const rows = account({ copy: allDay(20), review: timed(10, 15) });
    const result = mount();
    await drop(result, "chunk", dayOf(12));
    expect(writes()).toEqual(sent("chunk", timed(12, 15)));
    store.getCalendarItems.mockResolvedValue({ ...rows, bits: [...rows.bits, bit("other", "site", allDay(11))], chunks: [{ ...rows.chunks[0], parentId: "other" }] });
    await drop(result, "chunk", dayOf(12));
    expect(result.current.conflictState).toMatchObject({ open: true, parentDeadline: june(11) });
  });
  it.each(KINDS)("%s: sends once what this tab does not know yet to be refused, and adds nothing to the store's word", async (type) => {
    for (const write of [store.updateNode, store.updateBit, store.updateChunk]) write.mockRejectedValue(markReported(new WriteRejectedError("gone", { code: "not_found" })));
    await drop(mount(), type, dayOf(12));
    expect(writes()).toHaveLength(1);
    expect(toasts.showToastIn).not.toHaveBeenCalled();
  });
  it("still throws an error nobody reported", async () => {
    store.updateNode.mockRejectedValue(new Error("bug"));
    await expect(mount().current.handleDragEnd(event("node", dayOf(12)))).rejects.toThrow("bug");
  });
});

it("writes nothing for what left the page, for no target and for one of a Grid", async () => {
  const result = mount();
  await act(async () => void (await result.current.handleDragEnd({ ...event("bit", dayOf(12)), active: { id: "pool:copy", data: { current: {} } } } as never)));
  await drop(result, "bit", null);
  await drop(result, "bit", { kind: "grid-cell", parentId: null, x: 1, y: 1 });
  expect(writes()).toEqual([]);
});

it("marks what is under the pointer until the drop, and until a drag is taken back", async () => {
  const result = mount();
  const over = () => act(() => result.current.handleDragOver({ over: { id: "calendar-unschedule:items" } } as never));
  over();
  expect(result.current.overTargetId).toBe("calendar-unschedule:items");
  act(() => result.current.handleDragCancel());
  expect(result.current.overTargetId).toBeNull();
  over();
  await drop(result, "bit", dayOf(12));
  expect(result.current.overTargetId).toBeNull();
});

it("drags with the sensors of a Grid", () => {
  expect(mount().current.sensors.map(({ sensor }) => sensor)).toEqual([GridMouseSensor, HoldTouchSensor, GridKeyboardSensor]);
});
