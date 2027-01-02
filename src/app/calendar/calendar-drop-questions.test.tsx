import "@testing-library/jest-dom/vitest";
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import type { DndContextProps } from "@dnd-kit/core";
import type { ReactNode } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { createToastRows, stepPastProjectRow, toastCopy } from "@/lib/copy/feedback";
import { chunkToRow } from "@/lib/db/row-mapping";
import { baseEntities } from "@/lib/db/boundary-cases";
import { day, ITEM, setup, STEP, SUB, TASK, type Table } from "@/lib/db/pull-server-test-utils";
import { useCalendarStore } from "@/stores/calendar-store";
import { useLocaleStore } from "@/stores/locale-store";

// What a drop on the Calendar asks (SPEC Calendar, What a drop does; Task 364): the page, the windows, the store and the
// queue are the real ones, over a server that goes by what the request really names. Only the drag itself is made up.
// Item is a project due on 27 January 2027, in it the task Task, due on the 22nd, in that the step Step, on the 20th.

let server: Awaited<ReturnType<typeof setup>>;
const offline = vi.hoisted(() => ({ is: false }));
const toasts = vi.hoisted(() => ({ showToast: vi.fn(), showToastIn: vi.fn(), showNamedToast: vi.fn(), showActionToast: vi.fn() }));
const reportOfflineWrite = vi.hoisted(() => vi.fn());
vi.mock("@/lib/feedback/toast", () => toasts);
vi.mock("@/lib/feedback/offline-write", async (original) => ({ ...(await original<object>()), reportOfflineWrite }));
vi.mock("@/lib/db/datastore", () => ({ getDataStore: async () => server.store, liveRead: (read: never) => server.store.liveRead(read) }));
vi.mock("@/lib/auth/session", async (original) => ({ ...(await original<object>()), getSessionController: () => ({ store: server.snapshot }) }));
vi.mock("@/lib/db/connection", async (original) => ({ ...(await original<object>()), getConnectionMonitor: () => ({ isOffline: () => offline.is }) }));
vi.mock("next/navigation", () => ({ usePathname: () => "/calendar/weekly", useRouter: () => ({ push: vi.fn() }), useSearchParams: () => new URLSearchParams() }));
vi.mock("@/components/layout/sidebar", () => ({ Sidebar: () => null }));
vi.mock("motion/react", async () => {
  const { createElement, forwardRef } = await import("react");
  const plain = (tag: string) =>
    forwardRef<HTMLElement, Record<string, unknown>>(function Plain(props, ref) {
      return createElement(tag, { ref, className: props.className }, props.children as ReactNode);
    });
  const pass = ({ children }: { children: ReactNode }) => children;
  return { motion: { aside: plain("aside"), div: plain("div") }, AnimatePresence: pass, LayoutGroup: pass, useReducedMotion: () => true };
});
const context = vi.hoisted(() => ({}) as Pick<DndContextProps, "onDragEnd">);
vi.mock("@dnd-kit/core", async (original) => ({
  ...(await original<typeof import("@dnd-kit/core")>()),
  DndContext: ({ children, onDragEnd }: DndContextProps) => (Object.assign(context, { onDragEnd }), children),
}));

const { default: CalendarLayout } = await import("@/app/calendar/layout");
const { default: WeeklyCalendarPage } = await import("@/app/calendar/weekly/page");
const { promoteBit } = await import("@/hooks/use-promote-bit");
const { waitingDues, getShownTasks } = await import("@/hooks/waiting-due");
const { getShownSteps, stepQueue } = await import("@/lib/step-queue");

const OTHER_TASK = "00000000-0000-4000-8000-000000000043";
const STEP2 = "00000000-0000-4000-8000-000000000044";
const TYPE = { [ITEM]: "node", [SUB]: "node", [TASK]: "bit", [OTHER_TASK]: "bit", [STEP]: "chunk", [STEP2]: "chunk" };
const settle = (ms = 0) => act(async () => void (await vi.advanceTimersByTimeAsync(ms)));
/** The keys do nothing for the first half second. */
const see = () => settle(600);
async function drop(id: string, to: number | null, place = to === null ? "placed" : "pool") {
  const data = to === null ? { kind: "calendar-unschedule" } : { kind: "calendar-date", timestamp: day(to), dateKey: `2027-01-${to}` };
  await act(async () => void context.onDragEnd!({ active: { id: `${place}:${id}`, data: { current: { id, type: TYPE[id] } } }, activatorEvent: new Event("mousedown"), over: { id: "over", data: { current: data } } } as never));
  await settle();
}
const question = () => screen.queryByRole("alertdialog");
const press = async (name: string | RegExp) => {
  fireEvent.click(screen.getByRole("button", { name }));
  await settle();
};
const YES = "함께 조정";
const ALONE = /만 조정$/;
const sent = () => server.requests.map(({ args }) => args);
const answer = async (at = server.requests.length - 1) => {
  server.requests[at].answer();
  await settle();
};
/** Another tab. `isNews`: this one has read it. */
async function elsewhere(table: Table, id: string, values: Record<string, unknown>, isNews = true) {
  server.elsewhere(table, id, values);
  if (isNews) await act(async () => void (await server.snapshot.refetch()));
  await settle();
}
const due = (n: number) => ({ deadline: day(n), deadline_all_day: true });
const at = (n: number) => ({ time: day(n), time_all_day: true });
/** The day on which an item stands in the week that is shown. */
const dayShown = (id: string) => document.querySelector(`[data-drag-id="placed:${id}"]`)?.closest("div:has(> [data-calendar-day])")?.querySelector<HTMLElement>("[data-calendar-day]")?.dataset.calendarDay?.slice(-2) ?? null;
const stored = () => ({ item: server.rows.nodes.get(ITEM)!.deadline, task: server.rows.bits.get(TASK)!.deadline, step: server.rows.chunks.get(STEP)!.time });
/** The reads of the account wait until the returned function is called. */
function holdReads() {
  let go!: () => void;
  const held = new Promise<void>((resolve) => (go = resolve));
  const real = server.fetchSnapshot.getMockImplementation()!;
  server.fetchSnapshot.mockImplementation(async () => (await held, real()));
  return async () => {
    server.fetchSnapshot.mockImplementation(real);
    go();
    await settle();
  };
}
const toldStep = () => toasts.showToast.mock.calls.filter(([row]) => row === toastCopy.rolledBackDeadline).map(([, title]) => title);

beforeEach(async () => {
  vi.useFakeTimers();
  vi.setSystemTime(new Date(2027, 0, 18, 10));
  vi.clearAllMocks();
  offline.is = false;
  useLocaleStore.setState({ language: "ko" });
  useCalendarStore.setState({ drillDownPath: [], currentWeekStart: new Date(2027, 0, 24), expandedDay: null, isPoolCollapsed: false });
  vi.stubGlobal("ResizeObserver", class { observe() {} unobserve() {} disconnect() {} });
  server = await setup({ offline: () => offline.is });
  server.rows.chunks.set(STEP2, chunkToRow({ ...baseEntities.chunk, id: STEP2, title: "Second", parentId: TASK, time: null, timeAllDay: false, order: 1, status: "incomplete" } as never, "00000000-0000-4000-8000-0000000000aa") as never);
  server.rows.bits.set(OTHER_TASK, { ...server.rows.bits.get(TASK)!, id: OTHER_TASK, title: "Other", x: 5, y: 5, deadline: null, deadline_all_day: false });
  await server.snapshot.refetch();
  render(<CalendarLayout><WeeklyCalendarPage /></CalendarLayout>);
  await settle();
});
afterEach(async () => {
  cleanup();
  await settle(1_000);
  expect([waitingDues.size, getShownTasks().size, getShownSteps().size]).toEqual([0, 0, 0]);
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

describe("a task dropped past its project's deadline", () => {
  it("asks, with both dates, and 취소 writes nothing and gives the focus to the card", async () => {
    await drop(TASK, 29);
    expect(question()).toHaveTextContent("'Task'");
    expect(question()).toHaveTextContent(/1월 29일.*1월 27일.*→.*1월 29일/);
    expect(dayShown(TASK)).toBeNull();
    await press("취소");
    await settle(300);
    expect([question(), sent()]).toEqual([null, []]);
    expect(document.activeElement).toHaveAttribute("data-drag-id", `pool:${TASK}`);
  });

  it("함께 조정 moves both in one call, and the task stands on its day from the press on", async () => {
    await drop(TASK, 29);
    const read = holdReads();
    await press(YES);
    expect([question(), sent().length, dayShown(TASK)]).toEqual([null, 0, "29"]);
    await read();
    expect(sent()).toEqual([expect.objectContaining({ p_id: TASK, p_changes: due(29), p_extend_parent: true })]);
    await answer();
    expect(stored()).toMatchObject({ item: day(29), task: day(29) });
    expect([dayShown(TASK), sent().length]).toEqual(["29", 1]);
  });

  it("is saved alone when the project's deadline moves out of the way, before the answer and during the read", async () => {
    await drop(TASK, 29);
    await elsewhere("nodes", ITEM, due(31));
    expect([question(), sent()]).toEqual([null, [expect.objectContaining({ p_changes: due(29), p_extend_parent: false })]]);
    await answer();
    await elsewhere("nodes", ITEM, due(29));
    await drop(TASK, 30);
    await elsewhere("nodes", ITEM, due(31), false);
    await press(YES);
    expect(sent()[1]).toMatchObject({ p_changes: due(30), p_extend_parent: false });
    await answer();
    expect(stored()).toMatchObject({ item: day(31), task: day(30) });
  });

  it("is asked about again when the project got another deadline during the read, and is not sent before", async () => {
    await drop(TASK, 29);
    await elsewhere("nodes", ITEM, due(28), false);
    await press(YES);
    expect([sent(), dayShown(TASK)]).toEqual([[], null]);
    expect(question()).toHaveTextContent(/1월 28일.*→.*1월 29일/);
    await press(YES);
    expect(sent()).toHaveLength(1);
    await answer();
    expect(stored()).toMatchObject({ item: day(29), task: day(29) });
  });

  it("is asked about again when the server refuses it, and never sent again by itself", async () => {
    await drop(TASK, 25);
    await elsewhere("nodes", ITEM, due(24), false);
    await answer();
    expect(question()).toHaveTextContent(/1월 24일.*→.*1월 25일/);
    await see();
    expect([sent().length, toasts.showToast.mock.calls.length]).toEqual([1, 0]);
    await press("취소");
    expect([sent().length, stored().task]).toEqual([1, day(22)]);
  });

  it("is not asked about, nor told, once its × has cleared it", async () => {
    await drop(TASK, 25);
    await elsewhere("nodes", ITEM, due(24), false);
    fireEvent.click(screen.getAllByRole("button", { name: "Unschedule Task" })[0]);
    await settle();
    await answer(0);
    await settle();
    await answer();
    expect([question(), toasts.showToast.mock.calls.length, stored().task]).toEqual([null, 0, null]);
  });

  it("is told by a toast, not asked about, when the user has gone on to something else", async () => {
    await drop(TASK, 25);
    await elsewhere("nodes", ITEM, due(24), false);
    const layer = document.body.appendChild(Object.assign(document.createElement("div"), { role: "dialog" }));
    await answer();
    layer.remove();
    expect([question(), toldStep()]).toEqual([null, ["Task"]]);
  });

  it("two of one project, answered one after the other, are not asked about for the user's own change", async () => {
    await drop(TASK, 29);
    await press(YES);
    await drop(OTHER_TASK, 30);
    expect(question()).toHaveTextContent(/1월 27일.*→.*1월 30일/);
    await settle(300);
    server.requests[0].commit();
    const read = holdReads();
    await press(YES);
    // The first answer comes during the read of the second.
    await answer(0);
    await read();
    expect([question(), sent().length]).toEqual([null, 2]);
    await answer();
    expect(stored().item).toBe(day(30));
  });
});

describe("what is later inside", () => {
  it("a task before its step: each answer is one call, and × and Esc leave everything", async () => {
    for (const leave of ["마감일 바꾸기 그만두기", "Escape"]) {
      await drop(TASK, 19);
      expect(question()).toHaveTextContent("'Step'");
      await see();
      if (leave === "Escape") fireEvent.keyDown(document.activeElement!, { key: "Escape" });
      else await press(leave);
      await settle(300);
      expect([question(), sent()]).toEqual([null, []]);
      expect(document.activeElement).toHaveAttribute("data-drag-id", `pool:${TASK}`);
    }
    await drop(TASK, 19);
    await press(ALONE);
    expect(sent()).toEqual([expect.objectContaining({ p_changes: due(19) })]);
    expect(sent()[0].p_pull ?? null).toBeNull();
    await answer();
    await drop(TASK, 18);
    await press(YES);
    expect(sent()[1]).toMatchObject({ p_changes: due(18), p_pull: { chunks: [{ id: STEP, ...at(18) }] } });
    await answer();
    expect(stored()).toMatchObject({ task: day(18), step: day(18) });
  });

  it("a project before its task: asks about the whole chain", async () => {
    await drop(ITEM, 21, "node-pool");
    expect(question()).toHaveTextContent("외 1개");
    await press(YES);
    expect(sent()).toEqual([expect.objectContaining({ p_id: ITEM, p_changes: due(21), p_pull: { bits: [{ id: TASK, ...due(21) }], nodes: [{ id: SUB, ...due(21) }] } })]);
    await answer();
  });

  it("leaves what another tab moved meanwhile, and closes when the item itself goes", async () => {
    await drop(TASK, 19);
    await elsewhere("chunks", STEP, at(21));
    await press(YES);
    expect(sent()[0].p_pull ?? null).toBeNull();
    await answer();
    await drop(TASK, 18);
    await elsewhere("bits", TASK, { deleted_at: 9 });
    expect([question(), sent().length]).toEqual([null, 1]);
  });

  describe("after the question about the project", () => {
    beforeEach(async () => {
      await elsewhere("nodes", ITEM, due(10));
      await drop(TASK, 15);
      expect(question()).toHaveTextContent(/1월 10일.*→.*1월 15일/);
    });
    it("one yes after the other is one call", async () => {
      await press(YES);
      expect([screen.getAllByRole("alertdialog").at(-1)!.textContent, sent()]).toEqual([expect.stringContaining("'Step'"), []]);
      await settle(300);
      await press(YES);
      expect(sent()).toEqual([expect.objectContaining({ p_changes: due(15), p_extend_parent: true, p_pull: { chunks: [{ id: STEP, ...at(15) }] } })]);
      await answer();
      expect(stored()).toEqual({ item: day(15), task: day(15), step: day(15) });
    });
    it("each can be given up, and then nothing is sent", async () => {
      await press("취소");
      await settle(300);
      expect([question(), sent()]).toEqual([null, []]);
      await drop(TASK, 15);
      await press(YES);
      await settle(300);
      await press("마감일 바꾸기 그만두기");
      await settle(300);
      expect([question(), sent()]).toEqual([null, []]);
      expect(document.activeElement).toHaveAttribute("data-drag-id", `pool:${TASK}`);
    });
    it("a deadline that changed by the second answer is asked about, and the answer about the steps is kept", async () => {
      await press(YES);
      await settle(300);
      await elsewhere("nodes", ITEM, due(12));
      await press(YES);
      await settle(300);
      expect([question()?.textContent, sent()]).toEqual([expect.stringMatching(/1월 12일.*→.*1월 15일/), []]);
      await press(YES);
      expect(sent()).toEqual([expect.objectContaining({ p_extend_parent: true, p_pull: { chunks: [{ id: STEP, ...at(15) }] } })]);
      await answer();
    });
  });
});

const clearStep2 = async () => {
  fireEvent.click(screen.getAllByRole("button", { name: "Unschedule Second" })[0]);
  await settle();
};

describe("a step", () => {
  it("dropped past its task's deadline asks in its own words, and yes takes its place in the same call", async () => {
    await drop(STEP, 25);
    expect(question()).toHaveTextContent("할 일");
    await press(YES);
    expect([dayShown(STEP), sent().length]).toEqual(["25", 1]);
    expect(sent()[0]).toMatchObject({ p_id: STEP, p_changes: at(25), p_extend_parent: true });
    await answer();
    expect(stored()).toMatchObject({ task: day(25), step: day(25) });
    await drop(STEP2, 21);
    expect(sent()[1]).toMatchObject({ p_id: STEP2, p_changes: at(21), p_place: { after: null } });
    await answer();
  });

  it("two of one task on a slow answer: each stands on its day, one call each, and the second yes is not asked again", async () => {
    await drop(STEP, 25);
    await press(YES);
    await drop(STEP2, 26);
    expect(question()).toHaveTextContent(/1월 22일.*→.*1월 26일/);
    await settle(300);
    server.requests[0].commit();
    await press(YES);
    expect([dayShown(STEP), dayShown(STEP2), question()]).toEqual(["25", "26", null]);
    await answer(0);
    await settle();
    await answer();
    expect([sent().length, sent()[1], stored().task]).toEqual([2, expect.objectContaining({ p_id: STEP2, p_extend_parent: true }), day(26)]);
  });

  it("waits for a small window in its task's window, and is not sent once it is taken back on the left list", async () => {
    const release = stepQueue(TASK).hold();
    await drop(STEP2, 19);
    expect([sent(), getShownSteps().get(STEP2)]).toEqual([[], { deadline: day(19), deadlineAllDay: true }]);
    await drop(STEP2, 18);
    await drop(STEP2, 18);
    expect(getShownSteps().get(STEP2)).toMatchObject({ deadline: day(18) });
    // It had no date: the left list takes back the first one.
    await drop(STEP2, null);
    release();
    await settle();
    expect(sent()).toEqual([]);
  });

  it("says nothing of a refusal once a newer day was chosen", async () => {
    await drop(STEP, 21);
    await drop(STEP, 19);
    server.refusal.current = { status: "rejected", result: null, changes: {}, rejection: { code: "invalid_input" } } as never;
    await answer(0);
    server.refusal.current = null;
    await answer();
    expect([sent().length, toldStep(), stored().step]).toEqual([2, [], day(19)]);
  });

  it.each([["its ×", clearStep2], ["the left list", () => drop(STEP2, null)]] as const)("cleared by %s while the answer to its first date is lost: the clear goes, and it has none", async (_, clearIt) => {
    await drop(STEP2, 25);
    await press(YES);
    const read = holdReads();
    server.requests[0].commit();
    server.requests[0].lose();
    await settle();
    await clearIt();
    await read();
    await settle(2_000);
    for (let at = 1; at < server.requests.length; at += 1) await answer(at);
    expect([sent().length, server.rows.chunks.get(STEP2)!.time, dayShown(STEP2)]).toEqual([2, null, null]);
  });

  it("dropped while a promotion waits for its task's date goes before the promotion", async () => {
    await drop(TASK, 29);
    const read = holdReads();
    await press(YES);
    const promotion = promoteBit({ id: TASK, title: "Task" });
    await settle();
    await drop(STEP, 28);
    await read();
    for (let at = 0; at < 2; at += 1) await answer(at);
    expect(server.requests.map(({ name }) => name)).toEqual(["update_bit", "update_chunk", "promote_bit_to_node"]);
    server.requests[2].lose();
    await settle(2_000);
    await promotion;
  });

  it("gets its date back with a word when its clear is refused", async () => {
    server.refusal.current = { status: "rejected", result: null, changes: {}, rejection: { code: "invalid_input" } } as never;
    await drop(STEP, null);
    await answer();
    expect([toldStep(), stored().step]).toEqual([["Step"], day(20)]);
  });

  it("loses its date through the queue, once", async () => {
    await drop(STEP, null);
    expect(sent()).toEqual([expect.objectContaining({ p_id: STEP, p_changes: { time: null, time_all_day: false } })]);
    await answer();
  });

  it("is judged once its task's own date has gone", async () => {
    await drop(TASK, 29);
    const read = holdReads();
    await press(YES);
    await drop(STEP, 28);
    expect([sent(), question(), toasts.showToastIn.mock.calls, dayShown(STEP)]).toEqual([[], null, [], "28"]);
    await read();
    expect([question(), toasts.showToastIn.mock.calls]).toEqual([null, []]);
    await answer(0);
    await settle();
    await answer();
    expect(stored()).toMatchObject({ task: day(29), step: day(28) });
  });

  const clearStep = async () => {
    fireEvent.click(screen.getAllByRole("button", { name: "Unschedule Step" })[0]);
    await settle();
  };
  it.each([["cleared by its ×", clearStep, null], ["dropped on another day", () => drop(STEP, 26), 26]] as const)("%s while it waits for its task's date: that alone is saved", async (_, act_, last) => {
    await drop(TASK, 29);
    const read = holdReads();
    await press(YES);
    await drop(STEP, 28);
    await act_();
    await read();
    for (let at = 0; at < server.requests.length; at += 1) await answer(at);
    expect([sent().length, stored()]).toEqual([2, { item: day(29), task: day(29), step: last === null ? null : day(last) }]);
  });
  it("cleared by its × while its date is on its way: it goes at once, and a refusal of the older date says nothing", async () => {
    await drop(STEP, 21);
    await drop(STEP, 24);
    await press("취소");
    await elsewhere("bits", TASK, due(20), false);
    useCalendarStore.setState({ currentWeekStart: new Date(2027, 0, 17) });
    await settle(300);
    expect(dayShown(STEP)).toBe("21");
    await clearStep();
    expect(dayShown(STEP)).toBeNull();
    server.refusal.current = { status: "rejected", result: null, changes: {}, rejection: { code: "deadline_exceeds_parent", table: "bits" } } as never;
    await answer(0);
    server.refusal.current = null;
    await answer();
    expect([question(), toasts.showToast.mock.calls.length, stored().step]).toEqual([null, 0, null]);
  });

  describe("whose task's date was not sent after all", () => {
    /** The step is dropped while the task's yes still reads the account, and that read fails. */
    async function dropLate(meanwhile: () => Promise<unknown>) {
      await drop(TASK, 29);
      let fail!: () => void;
      const real = server.fetchSnapshot.getMockImplementation()!;
      server.fetchSnapshot.mockImplementation(() => new Promise((_, reject) => (fail = () => reject(new Error("down")))));
      await press(YES);
      await drop(STEP, 25);
      await meanwhile();
      fail();
      await settle(300);
      server.fetchSnapshot.mockImplementation(real);
    }
    it("is asked about then", async () => {
      await dropLate(async () => {});
      expect(question()).toHaveTextContent("'Step'");
      await press("취소");
    });
    it("takes no other question's place, and is told", async () => {
      await dropLate(() => drop(OTHER_TASK, 30));
      expect(question()).toHaveTextContent("'Other'");
      expect(toldStep()).toContain("Step");
      await press("취소");
    });
    it("is told when the page was left", async () => {
      await dropLate(async () => cleanup());
      expect(toldStep()).toContain("Step");
    });
  });

  it("whose project came before it during the read is not sent, and the toast says why", async () => {
    await drop(STEP, 25);
    await elsewhere("nodes", ITEM, due(24), false);
    await press(YES);
    expect([sent(), question(), toasts.showToastIn.mock.lastCall?.[1].single("Step")]).toEqual([[], null, stepPastProjectRow("ko").single("Step")]);
  });

  it("is asked about again with its task's newer deadline, and a refusal without one is told", async () => {
    await drop(STEP, 25);
    await elsewhere("bits", TASK, due(23), false);
    await press(YES);
    await settle(300);
    expect([sent(), question()?.textContent]).toEqual([[], expect.stringMatching(/1월 23일.*→.*1월 25일/)]);
    await press("취소");
    server.refusal.current = { status: "rejected", result: null, changes: {}, rejection: { code: "invalid_input" } } as never;
    await drop(STEP, 21);
    await answer();
    expect([toldStep(), dayShown(STEP)]).toEqual([["Step"], null]);
  });
});

describe("between a yes and its request", () => {
  const during = async (id: string, to: number, act_: () => Promise<unknown>) => {
    await drop(id, to);
    const read = holdReads();
    await press(YES);
    await act_();
    await read();
  };
  it.each([["a task", TASK], ["a step", STEP]])("%s dropped on another day goes there alone, in one call", async (_, id) => {
    await during(id, 29 - (id === STEP ? 3 : 0), () => drop(id, 21));
    expect(sent()).toHaveLength(1);
    expect(sent()[0].p_changes).toEqual(id === STEP ? at(21) : due(21));
    await answer();
    expect([question(), toasts.showToast.mock.calls.length]).toEqual([null, 0]);
  });
  it.each([["a task", TASK, 29, 22], ["a step", STEP, 25, 20]] as const)("%s dropped back on its stored day is not sent", async (_, id, to, back) => {
    await during(id, to, () => drop(id, back, "placed"));
    expect([sent(), question(), toasts.showToast.mock.calls.length]).toEqual([[], null, 0]);
  });
  it("a task cleared by its × stays cleared", async () => {
    await during(TASK, 29, async () => {
      fireEvent.click(screen.getAllByRole("button", { name: "Unschedule Task" })[0]);
      await settle();
    });
    expect(sent()).toEqual([expect.objectContaining({ p_changes: { deadline: null, deadline_all_day: false } })]);
    await answer();
    // A second one would go only after the answer to the first.
    expect([sent().length, stored().task, stored().item]).toEqual([1, null, day(27)]);
  });
  it.each([["a task", TASK, 29], ["a step", STEP, 25]] as const)("%s trashed elsewhere is sent and told nowhere", async (_, id, to) => {
    await during(id, to, () => elsewhere("bits", TASK, { deleted_at: 9 }, false));
    expect([sent(), question(), toasts.showToast.mock.calls.length]).toEqual([[], null, 0]);
  });
  it("a task let go on the left list from its day loses its date, and the older yes does not bring it back", async () => {
    await during(TASK, 29, () => drop(TASK, null));
    expect(sent()).toEqual([expect.objectContaining({ p_changes: { deadline: null, deadline_all_day: false } })]);
    await answer();
    // A second one would go only after the answer to the first.
    expect([sent().length, stored().task, stored().item]).toEqual([1, null, day(27)]);
  });
  it("a step cleared by its × stays cleared, and its task where it was", async () => {
    await during(STEP, 25, async () => {
      fireEvent.click(screen.getAllByRole("button", { name: "Unschedule Step" })[0]);
      await settle();
    });
    expect(sent()).toEqual([expect.objectContaining({ p_id: STEP, p_changes: { time: null, time_all_day: false } })]);
    await answer();
    expect([sent().length, stored().step, stored().task]).toEqual([1, null, day(22)]);
  });
  it("a task that another tab dated once the page was left keeps that date", async () => {
    await during(TASK, 29, async () => {
      cleanup();
      await elsewhere("bits", TASK, due(24), false);
    });
    expect([sent(), stored().task]).toEqual([[], day(24)]);
  });
  it("a promotion waits for it", async () => {
    let promotion: Promise<unknown> = Promise.resolve();
    await during(TASK, 29, async () => {
      promotion = promoteBit({ id: TASK, title: "Task" });
      await settle();
      expect(sent()).toEqual([]);
    });
    expect(server.requests.map(({ name }) => name)[0]).toBe("update_bit");
    server.rpc.mockResolvedValue({ data: null, error: { message: "" }, status: 400 });
    await answer(0);
    for (const { lose } of server.requests.slice(1)) lose();
    await settle(2_000);
    await promotion;
  });
  it.each([["a task", TASK, 29], ["a step", STEP, 25]] as const)("%s goes also when the page is left", async (_, id, to) => {
    await during(id, to, async () => cleanup());
    expect(sent()).toHaveLength(1);
    await answer();
  });
});

describe("a read or a save that fails", () => {
  it.each([["a task", TASK, 29], ["a step", STEP, 25]] as const)("%s: nothing is sent without a read, and it is told once", async (_, id, to) => {
    await drop(id, to);
    const real = server.fetchSnapshot.getMockImplementation()!;
    server.fetchSnapshot.mockRejectedValue(new Error("down"));
    await press(YES);
    await settle(3_000);
    server.fetchSnapshot.mockImplementation(real);
    expect([sent(), toasts.showToast.mock.calls.length, dayShown(id)]).toEqual([[], 1, null]);
  });
  it.each([["a task", TASK, 29], ["a step", STEP, 25]] as const)("%s: offline nothing is sent, and the offline toast alone says so", async (_, id, to) => {
    await drop(id, to);
    offline.is = true;
    await press(YES);
    expect([sent(), reportOfflineWrite.mock.calls.length, toasts.showToast.mock.calls.length, dayShown(id)]).toEqual([[], 1, 0, null]);
  });
  it.each([["a task", TASK, 29], ["a step", STEP, 25]] as const)("%s without an answer: kept it stays, not kept it is told and goes back", async (_, id, to) => {
    for (const isKept of [false, true]) {
      toasts.showToast.mockClear();
      await drop(id, to);
      await press(YES);
      const request = server.requests.at(-1)!;
      if (isKept) request.commit();
      request.lose();
      await settle(2_000);
      expect([toasts.showToast.mock.calls.length, dayShown(id)]).toEqual(isKept ? [0, String(to)] : [1, null]);
    }
  });
  it("says of a project what was not moved along once a newer day was sent", async () => {
    await drop(ITEM, 21, "node-pool");
    await press(YES);
    await drop(ITEM, 30, "node-pool");
    server.refusal.current = { status: "rejected", result: null, changes: {}, rejection: { code: "invalid_input" } } as never;
    await answer(0);
    server.refusal.current = null;
    expect([toasts.showToast.mock.calls.length, toasts.showNamedToast.mock.lastCall?.[1].key]).toEqual([0, createToastRows("ko").pullNotSaved.key]);
    await answer();
  });
});

describe("the question itself", () => {
  it("is not answered by a key or a second press that was meant for the drop", async () => {
    fireEvent(window, new MouseEvent("pointerup", { clientX: 400, clientY: 300 }));
    await drop(TASK, 29);
    const yes = screen.getByRole("button", { name: YES });
    for (const key of ["Enter", " ", "Escape"]) expect(fireEvent.keyDown(document.activeElement!, { key })).toBe(false);
    const down = new MouseEvent("pointerdown", { clientX: 401, clientY: 300, bubbles: true, cancelable: true });
    fireEvent(yes, down);
    fireEvent(yes, new MouseEvent("click", { clientX: 401, clientY: 300, detail: 2, bubbles: true, cancelable: true }));
    await settle();
    expect([question() !== null, sent()]).toEqual([true, []]);
    await see();
    await press(YES);
    expect(sent()).toHaveLength(1);
    await answer();
  });
  it("goes when its item does", async () => {
    for (const id of [STEP, TASK]) {
      await drop(id, 29 - (id === STEP ? 4 : 0));
      expect(question()).not.toBeNull();
      await elsewhere("bits", TASK, { deleted_at: 9 });
      await settle(300);
      expect([question(), sent()]).toEqual([null, []]);
      await elsewhere("bits", TASK, { deleted_at: null });
    }
  });
  it("goes unanswered with a step in the history", async () => {
    await drop(TASK, 29);
    fireEvent.popState(window);
    await settle(300);
    await drop(TASK, 19);
    fireEvent.popState(window);
    await settle(300);
    expect([question(), sent()]).toEqual([null, []]);
  });
  it("keeps its words while it fades, and speaks the device's language", async () => {
    useLocaleStore.setState({ language: "en" });
    await drop(TASK, 29);
    const words = question()!.textContent;
    expect(words).toMatch(/Task/);
    expect(words).not.toMatch(/[가-힣]/);
    const card = question()!;
    fireEvent.click(screen.getAllByRole("button").find((button) => button.textContent === "Cancel")!);
    expect(card.textContent).toBe(words);
    await settle(300);
  });
});
