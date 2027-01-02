import { act, renderHook } from "@testing-library/react";
import type { DragEndEvent } from "@dnd-kit/core";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { useCalendarDrop } from "@/hooks/use-calendar-drop";
import { GridKeyboardSensor, GridMouseSensor, HoldTouchSensor } from "@/lib/dnd-sensors";
import { toastCopy } from "@/lib/copy/feedback";
import { WriteRejectedError } from "@/lib/db/write-errors";
import { markReported } from "@/lib/db/write-failure";
import { calendarRows } from "@/lib/utils/calendar-list";
import { allDay, bit, chunk, june, node, timed } from "@/lib/utils/calendar-rows.fixture";
import type { Bit, Chunk, Node } from "@/types";
import { useLocaleStore } from "@/stores/locale-store";

// What a drop on the Calendar sends and says; what it comes to is tested in `calendar-drop.test.ts`, and what it asks on
// the real store in `src/app/calendar/calendar-drop-questions.test.tsx`.

const store = vi.hoisted(() => ({ updateNode: vi.fn(), updateBit: vi.fn(), updateChunk: vi.fn(), getCalendarItems: vi.fn(), getNode: vi.fn(), getBit: vi.fn(), getChunks: vi.fn() }));
const data = vi.hoisted(() => ({ stored: {} as object }));
vi.mock("@/hooks/use-calendar-data", () => ({ useCalendarData: () => data }));
const toasts = vi.hoisted(() => ({ showToast: vi.fn(), showToastIn: vi.fn(), showActionToast: vi.fn(() => "toast"), closeToast: vi.fn() }));
vi.mock("@/lib/db/datastore", () => ({ getDataStore: () => Promise.resolve(store) }));
vi.mock("@/lib/feedback/toast", () => toasts);
// What the server holds: the same rows.
vi.mock("@/lib/auth/session", () => ({
  getSessionController: () => ({
    store: {
      getBase: () => Object.fromEntries(Object.entries(data.stored as Rows).map(([table, rows]) => [table, new Map(rows.map((row: Node | Bit | Chunk) => [row.id, row]))])),
      subscribe: () => () => {},
    },
  }),
}));

const NONE = { deadline: null, deadlineAllDay: false };
type Date_ = { deadline: number | null; deadlineAllDay: boolean };
type Kind = "node" | "bit" | "chunk";
const KINDS = ["node", "bit", "chunk"] as const;
const IDS = { node: "pages", bit: "copy", chunk: "review" } as const;
const asStep = ({ deadline, deadlineAllDay }: Date_) => ({ time: deadline, timeAllDay: deadlineAllDay });

/** Site holds the project Pages and the task Copy, which holds the step Review. */
function account({ site = NONE, pages = NONE, copy = NONE, review = NONE }: Partial<Record<"site" | "pages" | "copy" | "review", Date_>> = {}) {
  const rows = { nodes: [node("site", site), node("pages", { parentId: "site", ...pages })], bits: [bit("copy", "site", copy)], chunks: [chunk("review", "copy", asStep(review))] };
  have(rows);
  return rows;
}
type Rows = { nodes: Node[]; bits: Bit[]; chunks: Chunk[] };
function have(rows: Rows) {
  data.stored = calendarRows(rows);
  store.getCalendarItems.mockResolvedValue(rows);
  store.getNode.mockImplementation(async (id: string) => rows.nodes.find((row) => row.id === id));
  store.getBit.mockImplementation(async (id: string) => rows.bits.find((row) => row.id === id));
  store.getChunks.mockImplementation(async (id: string) => rows.chunks.filter(({ parentId }) => parentId === id));
}
const withDate = (type: Kind, due: Date_) => account({ [IDS[type]]: due });
/** Without what a write says of its own refusal. */
const writes = () => [store.updateNode, store.updateBit, store.updateChunk].flatMap((write) => write.mock.calls).map(([id, due]) => [id, due]);
const sent = (type: Kind, due: Date_) => [[IDS[type], type === "chunk" ? asStep(due) : due]];

const LIST = { kind: "calendar-unschedule" };
const dayOf = (day: number) => ({ kind: "calendar-date", timestamp: june(day), dateKey: `2026-06-${day}` });
const event = (type: Kind, over: object | null, place = "pool"): DragEndEvent =>
  ({ active: { id: `${place}:${IDS[type]}`, data: { current: { id: IDS[type], type, title: "Old title" } } }, over: over && { id: "over", data: { current: over } } }) as unknown as DragEndEvent;
const mount = () => renderHook(() => useCalendarDrop()).result;
const drop = (result: ReturnType<typeof mount>, ...args: Parameters<typeof event>) => act(async () => {
  await result.current.handleDragEnd(event(...args));
  // A step goes through the queue of its task.
  await new Promise((done) => setTimeout(done));
});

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
    expect(result.current.questions).toMatchObject({ late: null, pull: null });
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
});

describe("the left list", () => {
  it.each(KINDS)("%s: loses its date when it comes from a day, and keeps it from a pool", async (type) => {
    const result = mount();
    withDate(type, allDay(10));
    for (const place of ["pool", "node-pool"]) await drop(result, type, LIST, place);
    expect(writes()).toEqual([]);
    await drop(result, type, LIST, "placed");
    expect(writes()).toEqual([[IDS[type], type === "chunk" ? asStep(NONE) : NONE]]);
  });
});

describe("a step past its task's deadline", () => {
  it.each([
    ["ko", "프로젝트 마감보다 늦어 'review'의 날짜를 옮기지 못했어요"],
    ["en", "Couldn't move the date of 'review' past the project's due date"],
  ] as const)("past its project's too: writes and asks nothing, and says why in the device's language (%s)", async (language, text) => {
    useLocaleStore.setState({ language });
    account({ site: allDay(12), copy: allDay(11) });
    const result = mount();
    await drop(result, "chunk", dayOf(13));
    expect(writes()).toEqual([]);
    expect(result.current.questions.late).toBeNull();
    const [said, row, title] = toasts.showToastIn.mock.lastCall!;
    expect([said, row.tone, row.single(title)]).toEqual([language, "failure", text]);
    // A day earlier it is a question and no refusal.
    await drop(result, "chunk", dayOf(12));
    expect(result.current.questions.late).toMatchObject({ kind: "step", item: allDay(12) });
  });
});

describe("what changed during the drag", () => {
  it.each(KINDS)("%s: one that another tab trashed is not written", async (type) => {
    const rows = withDate(type, allDay(10));
    const without = <Row extends { id: string }>(list: Row[]) => list.filter(({ id }) => id !== IDS[type]);
    have({ nodes: without(rows.nodes), bits: without(rows.bits), chunks: without(rows.chunks) });
    const result = mount();
    for (const over of [dayOf(12), LIST]) await drop(result, type, over, "placed");
    expect(writes()).toEqual([]);
  });
  it("leaves alone what is in a project on its way to Trash, which the account still shows as there", async () => {
    const rows = account({ copy: allDay(10), review: allDay(10), pages: allDay(10) });
    have({ ...rows, nodes: rows.nodes.filter(({ id }) => id !== "site") });
    const result = mount();
    for (const type of KINDS) await drop(result, type, dayOf(12), "placed");
    expect(writes()).toEqual([]);
  });
  it("leaves alone everything once the account was left", async () => {
    have({ nodes: [], bits: [], chunks: [] });
    const result = mount();
    for (const type of KINDS) await drop(result, type, dayOf(12), "placed");
    expect(writes()).toEqual([]);
  });
  it("gives a finished task its day all the same", async () => {
    const rows = account({ copy: allDay(10) });
    have({ ...rows, bits: [{ ...rows.bits[0], status: "complete" }] });
    await drop(mount(), "bit", dayOf(12));
    expect(writes()).toEqual(sent("bit", allDay(12)));
  });
  it("keeps the time that another tab gave it meanwhile, and judges it by the task it is in by then", async () => {
    const rows = account({ copy: allDay(20), review: timed(10, 15) });
    const result = mount();
    await drop(result, "chunk", dayOf(12));
    expect(writes()).toEqual(sent("chunk", timed(12, 15)));
    have({ ...rows, bits: [...rows.bits, bit("other", "site", allDay(11))], chunks: [{ ...rows.chunks[0], parentId: "other" }] });
    await drop(result, "chunk", dayOf(12));
    expect(result.current.questions.late).toMatchObject({ parent: { id: "other", ...allDay(11) } });
  });
  it.each(KINDS)("%s: sends once what this tab does not know yet to be refused, and adds nothing to the store's word", async (type) => {
    for (const write of [store.updateNode, store.updateBit, store.updateChunk]) write.mockRejectedValue(markReported(new WriteRejectedError("gone", { code: "not_found" })));
    await drop(mount(), type, dayOf(12));
    expect(writes()).toHaveLength(1);
    expect(toasts.showToastIn).not.toHaveBeenCalled();
  });
  it.each(KINDS)("%s: tells a clear that failed with an error nobody reported", async (type) => {
    withDate(type, allDay(10));
    for (const write of [store.updateNode, store.updateBit, store.updateChunk]) write.mockRejectedValue(new Error("bug"));
    await drop(mount(), type, LIST, "placed");
    expect(toasts.showToast.mock.calls).toEqual([[toastCopy.rolledBackDeadline, IDS[type]]]);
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
