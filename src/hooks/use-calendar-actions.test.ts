import { act } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { ToastPartProps } from "@/components/feedback/toast-part";
import { day, ITEM, setup, STEP, SUB, TASK, type Table } from "@/lib/db/pull-server-test-utils";
import type { Envelope } from "@/lib/db/snapshot-store";
import { useLocaleStore } from "@/stores/locale-store";

// A cleared date and its Undo (SPEC Calendar, Clearing a date; Task 365): the store, the queue and the toast helper are the
// real ones, over a server that goes by what the request really names. Sub is a project in Item, due on the 23rd of
// January 2027; Task is in Item too (27th) and due on the 22nd; its step Step is on the 20th.

const sonner = vi.hoisted(() => {
  const shown = new Map<string, { props: unknown }>();
  return {
    shown,
    toast: {
      custom: vi.fn((jsx: (id: string) => { props: unknown }, options: { id: string }) => (shown.set(options.id, jsx(options.id)), options.id)),
      dismiss: vi.fn((id: string) => shown.delete(id)),
    },
  };
});
vi.mock("sonner", () => ({ toast: sonner.toast }));
let server: Awaited<ReturnType<typeof setup>>;
const offline = vi.hoisted(() => ({ is: false }));
const reportOfflineWrite = vi.hoisted(() => vi.fn());
vi.mock("@/lib/feedback/offline-write", async (original) => ({ ...(await original<object>()), reportOfflineWrite }));
vi.mock("@/lib/db/datastore", () => ({ getDataStore: async () => server.store }));
vi.mock("@/lib/auth/session", async (original) => ({ ...(await original<object>()), getSessionController: () => ({ store: server.snapshot }) }));
vi.mock("@/lib/db/connection", async (original) => ({ ...(await original<object>()), getConnectionMonitor: () => ({ isOffline: () => offline.is }) }));

import { afterWaitingDue, getShownTasks, newestDues, showTask, waitingDues } from "@/hooks/waiting-due";
import { chunkActions } from "@/hooks/use-chunk-actions";
import { giveStepDate } from "@/hooks/give-step-date";
import { resetToasts } from "@/lib/feedback/toast";
import { getShownSteps, stepQueue } from "@/lib/step-queue";
import { clearDate, type ClearTarget } from "./use-calendar-actions";

const KINDS = ["project", "task", "step"] as const;
type Kind = (typeof KINDS)[number];
const TARGET: Record<Kind, ClearTarget> = { project: { id: SUB, type: "node" }, task: { id: TASK, type: "bit" }, step: { id: STEP, type: "chunk", taskId: TASK } };
const TABLE: Record<Kind, Table> = { project: "nodes", task: "bits", step: "chunks" };
const DAY = { project: 23, task: 22, step: 20 };
const TITLE = { project: "Sub", task: "Task", step: "Step" };
const WORD = { project: "마감을", task: "마감을", step: "날짜를" };
const fields = (kind: Kind, at: number | null, isAllDay: boolean) => (kind === "step" ? { time: at, time_all_day: isAllDay } : { deadline: at, deadline_all_day: isAllDay });
const hour = (n: number, h: number) => day(n) + h * 3_600_000;

const settle = (ms = 0) => act(async () => void (await vi.advanceTimersByTimeAsync(ms)));
const toasts = () => [...sonner.shown.values()].map(({ props }) => props as ToastPartProps);
const texts = () => toasts().map(({ text }) => text);
const sent = () => server.requests.map(({ args }) => args);
const last = () => server.requests.at(-1)!;
const answer = async () => (last().answer(), settle());
const row = (kind: Kind) => {
  const { deadline, deadline_all_day, time, time_all_day } = server.rows[TABLE[kind]].get(TARGET[kind].id) as Record<string, unknown>;
  return kind === "step" ? [time, time_all_day] : [deadline, deadline_all_day];
};
const CLEARED = { project: "'Sub'의 마감을 지웠어요", task: "'Task'의 마감을 지웠어요", step: "'Step'의 날짜를 지웠어요" };
const failedText = (kind: Kind) => `'${TITLE[kind]}'의 ${WORD[kind]} 되돌리지 못했어요`;

async function clear(kind: Kind) {
  void clearDate(TARGET[kind]);
  await settle();
}
/** Cleared, and told. */
async function cleared(kind: Kind) {
  await clear(kind);
  await answer();
  expect(texts()).toEqual([CLEARED[kind]]);
}
const press = async (at = 0) => {
  toasts()[at].action!.onPress();
  await settle();
};
async function elsewhere(table: Table, id: string, values: Record<string, unknown>, isNews = false) {
  server.elsewhere(table, id, values);
  if (isNews) await act(async () => void (await server.snapshot.refetch()));
}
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
const refuse = (code: string) => void (server.refusal.current = { status: "rejected", result: null, changes: {}, rejection: { code } } as unknown as Envelope);
/** What another place of the Calendar does with the item: a day is chosen for it. */
const redate = (kind: Kind, n: number) =>
  kind === "project" ? server.store.updateNode(SUB, { deadline: day(n), deadlineAllDay: true }) : kind === "task" ? server.store.updateBit(TASK, { deadline: day(n), deadlineAllDay: true }) : Promise.resolve(giveStep(n));
const giveStep = (n: number, takesPlace = true) =>
  giveStepDate(stepQueue(TASK).choose(STEP), { bitId: TASK, due: { deadline: day(n), deadlineAllDay: true }, takesPlace, agreed: null, language: "ko", actions: chunkActions });

beforeEach(async () => {
  vi.useFakeTimers();
  vi.setSystemTime(new Date(2027, 0, 18, 10));
  resetToasts();
  sonner.shown.clear();
  vi.clearAllMocks();
  offline.is = false;
  useLocaleStore.setState({ language: "ko" });
  server = await setup({ offline: () => offline.is });
});
afterEach(async () => {
  await settle(1_000);
  expect([waitingDues.size, getShownTasks().size, getShownSteps().size]).toEqual([0, 0, 0]);
  // No toast is left at "Undoing".
  expect(toasts().filter(({ undoing }) => undoing)).toEqual([]);
  vi.useRealTimers();
});

describe.each(KINDS)("a %s", (kind) => {
  it.each([[true, 0], [false, 15]])("is cleared in one call, told once it is confirmed, and put back with its day and time (all day: %s)", async (isAllDay, h) => {
    await elsewhere(TABLE[kind], TARGET[kind].id, fields(kind, hour(DAY[kind], h), isAllDay), true);
    await clear(kind);
    expect([texts(), sent()]).toEqual([[], [expect.objectContaining({ p_changes: fields(kind, null, false) })]]);
    await answer();
    expect(texts()).toEqual([CLEARED[kind]]);
    expect(toasts()[0]).toMatchObject({ tone: "success", language: "ko", action: { label: "되돌리기" }, timer: { duration: 6000 } });
    await press();
    expect(toasts()[0]).toMatchObject({ undoing: true, action: undefined });
    expect(sent()).toHaveLength(2);
    expect(sent()[1]).toMatchObject({ p_changes: fields(kind, hour(DAY[kind], h), isAllDay) });
    // Nothing goes along, and a step takes no place.
    expect(JSON.stringify(sent()[1])).not.toMatch(/"p_(pull|place)":[^n]/);
    expect(sent()[1].p_extend_parent ?? false).toBe(false);
    await answer();
    expect([texts(), row(kind)]).toEqual([[], [hour(DAY[kind], h), isAllDay]]);
  });

  it("has no toast after a refused clear but the old one, and none of its own after an unknown one that was not kept", async () => {
    refuse("invalid");
    await clear(kind);
    await answer();
    expect(texts()).toEqual([`Couldn't change the deadline of “${TITLE[kind]}”. The previous one is back.`]);
    await settle(7_000);
    server.refusal.current = null;
    await clear(kind);
    last().lose();
    await settle();
    expect(texts()).toEqual([`Couldn't change the deadline of “${TITLE[kind]}”. The previous one is back.`]);
  });

  it("is told after a lost answer that the account shows as kept, and not when that is not known", async () => {
    await clear(kind);
    last().commit();
    last().lose();
    await settle();
    expect(texts()).toEqual([CLEARED[kind]]);
    await press();
    await answer();
    await clear(kind);
    last().commit();
    server.fetchSnapshot.mockRejectedValueOnce(new Error("down"));
    last().lose();
    await settle();
    expect(texts()).toEqual([]);
  });

  it("writes nothing offline", async () => {
    offline.is = true;
    await clear(kind);
    expect([sent(), texts()]).toEqual([[], []]);
  });

  it("without a date sends and says nothing, as at a second press", async () => {
    await clear(kind);
    await clear(kind);
    expect(sent()).toHaveLength(1);
    await answer();
    await clear(kind);
    expect([sent().length, texts()]).toEqual([1, [CLEARED[kind]]]);
  });

  it("has no toast when it was trashed or dated again before the answer", async () => {
    await clear(kind);
    void redate(kind, 19);
    await settle();
    server.requests[0].answer();
    await settle();
    await answer();
    expect([texts(), row(kind)]).toEqual([[], [day(19), true]]);
    await clear(kind);
    await elsewhere(TABLE[kind === "step" ? "task" : kind], kind === "step" ? TASK : TARGET[kind].id, { deleted_at: 9 }, true);
    await answer();
    expect(texts()).toEqual([]);
  });

  it("keeps the date that another device gave it, which this tab had not read", async () => {
    await cleared(kind);
    await elsewhere(TABLE[kind], TARGET[kind].id, fields(kind, day(19), true));
    await press();
    expect([sent().length, texts(), row(kind)]).toEqual([1, [], [day(19), true]]);
  });

  it("keeps the date that was chosen here, before the press and during the read", async () => {
    await cleared(kind);
    void redate(kind, 19);
    await settle();
    await press();
    await answer();
    expect([sent().length, texts(), row(kind)]).toEqual([2, [], [day(19), true]]);
    await cleared(kind);
    const read = holdReads();
    await press();
    void redate(kind, 18);
    await settle();
    await read();
    await answer();
    expect([sent().length, texts(), row(kind)]).toEqual([4, [], [day(18), true]]);
  });

  it("stays cleared when it is cleared during the read, and during the request, with no 재시도 that would write over it", async () => {
    await cleared(kind);
    const read = holdReads();
    await press();
    await clear(kind);
    await read();
    expect([sent().length, texts(), row(kind)[0]]).toEqual([1, [], null]);

    await elsewhere(TABLE[kind], TARGET[kind].id, fields(kind, day(DAY[kind]), true), true);
    await cleared(kind);
    await press();
    const undo = last();
    await clear(kind);
    refuse("invalid");
    undo.answer();
    await settle();
    server.refusal.current = null;
    expect(texts()).toEqual([]);
    // The clear goes after it.
    expect(last()).not.toBe(undo);
    await answer();
    expect(row(kind)[0]).toBeNull();
  });

  it("sends nothing for one that was trashed, archived or deleted meanwhile", async () => {
    const [table, id] = kind === "step" ? (["bits", TASK] as const) : ([TABLE[kind], TARGET[kind].id] as const);
    for (const gone of [{ deleted_at: 9 }, { archived_at: 9 }]) {
      await elsewhere(TABLE[kind], TARGET[kind].id, fields(kind, day(DAY[kind]), true), true);
      await cleared(kind);
      const count = sent().length;
      await elsewhere(table, id, gone);
      await press();
      expect([sent().length, texts()]).toEqual([count, []]);
      await elsewhere(table, id, { deleted_at: null, archived_at: null }, true);
    }
    await elsewhere(TABLE[kind], TARGET[kind].id, fields(kind, day(DAY[kind]), true), true);
    await cleared(kind);
    server.rows[TABLE[kind]].delete(TARGET[kind].id);
    await press();
    expect(texts()).toEqual([]);
  });

  it("is put back when it was finished, moved or renamed meanwhile, and nothing else of it is written", async () => {
    await cleared(kind);
    const other = kind === "step" ? { title: "New", status: "complete" } : kind === "task" ? { title: "New", parent_id: SUB, status: "complete" } : { title: "New", parent_id: null };
    await elsewhere(TABLE[kind], TARGET[kind].id, other);
    await press();
    expect(sent()[1].p_changes).toEqual(fields(kind, day(DAY[kind]), true));
    await answer();
    expect([texts(), server.rows[TABLE[kind]].get(TARGET[kind].id)]).toEqual([[], expect.objectContaining({ ...other, ...fields(kind, day(DAY[kind]), true) })]);
  });

  it("offers 재시도 after another failure and after a read that failed, and does all of it again", async () => {
    await cleared(kind);
    refuse("invalid");
    await press();
    await answer();
    expect(texts()).toEqual([failedText(kind)]);
    expect(toasts()[0]).toMatchObject({ tone: "failure", action: { label: "재시도" } });
    server.refusal.current = null;
    server.fetchSnapshot.mockRejectedValueOnce(new Error("down"));
    const count = sent().length;
    await press();
    expect([sent().length, texts()]).toEqual([count, [failedText(kind)]]);
    await press();
    await answer();
    expect([texts(), row(kind)]).toEqual([[], [day(DAY[kind]), true]]);
  });

  it("has no 재시도 over a newer choice", async () => {
    await cleared(kind);
    refuse("invalid");
    await press();
    await answer();
    server.refusal.current = null;
    void redate(kind, 19);
    await settle();
    await answer();
    const count = sent().length;
    await press();
    expect([sent().length, texts(), row(kind)]).toEqual([count, [], [day(19), true]]);
  });

  it("is told once when it was cleared, dated and cleared again, by the last clear", async () => {
    await clear(kind);
    void redate(kind, 19);
    await settle();
    await clear(kind);
    server.requests[0].answer();
    await settle();
    expect(texts()).toEqual([]);
    while (row(kind)[0] !== null || server.requests.length < 3) await answer();
    await answer();
    expect(texts()).toEqual([CLEARED[kind]]);
    await press();
    await answer();
    expect(row(kind)).toEqual([day(19), true]);
  });

  it("has no 재시도 that would write over a newer clear on its way", async () => {
    await cleared(kind);
    refuse("invalid");
    await press();
    await answer();
    server.refusal.current = null;
    void redate(kind, 19);
    await settle();
    await answer();
    await clear(kind);
    const count = sent().length;
    await press();
    expect([sent().length, texts()]).toEqual([count, []]);
    await answer();
    expect([texts(), row(kind)[0]]).toEqual([[CLEARED[kind]], null]);
  });

  it("does not hide the refusal of a newer day that is on its way, and shows nothing of its own meanwhile", async () => {
    await cleared(kind);
    const tell = vi.fn();
    const choice = { deadline: day(19), deadlineAllDay: true };
    if (kind === "step") giveStep(19);
    else {
      newestDues.set(TARGET[kind].id, choice);
      void redate(kind, 19).catch(() => tell(newestDues.get(TARGET[kind].id) === choice));
    }
    await settle();
    refuse("invalid");
    await press();
    expect([texts(), sent().length, getShownTasks().size]).toEqual([[], 2, 0]);
    await answer();
    if (kind !== "step") expect(tell).toHaveBeenCalledWith(true);
  });

  it("stands nowhere else while the account is read, when a newer day was saved", async () => {
    await cleared(kind);
    void redate(kind, 19);
    await settle();
    await answer();
    const read = holdReads();
    await press();
    expect([getShownTasks().size, getShownSteps().size, texts()]).toEqual([0, 0, []]);
    await read();
  });

  it("of an older clear does not write over a newer one on its way", async () => {
    await cleared(kind);
    void redate(kind, 19);
    await settle();
    await answer();
    await clear(kind);
    const count = sent().length;
    await press();
    expect(sent()).toHaveLength(count);
    await answer();
    expect([texts(), row(kind)[0]]).toEqual([[CLEARED[kind]], null]);
    await press();
    await answer();
    expect(row(kind)).toEqual([day(19), true]);
  });

  it("brings back what the account had, not a day on its way that was refused, nor anything when it had none", async () => {
    void redate(kind, 19).catch(() => {});
    await settle();
    await clear(kind);
    refuse("invalid");
    server.requests[0].answer();
    await settle();
    server.refusal.current = null;
    await answer();
    expect(texts()).toEqual([CLEARED[kind]]);
    await press();
    await answer();
    expect(row(kind)).toEqual([day(DAY[kind]), true]);

    await elsewhere(TABLE[kind], TARGET[kind].id, fields(kind, null, false), true);
    const from = server.requests.length;
    void redate(kind, 19).catch(() => {});
    await settle();
    await clear(kind);
    refuse("invalid");
    server.requests[from].answer();
    await settle();
    server.refusal.current = null;
    await answer();
    expect([texts(), row(kind)[0]]).toEqual([[], null]);
  });

  it("says nothing of a refusal once the item has gone", async () => {
    await cleared(kind);
    refuse("not_found");
    await press();
    await answer();
    expect(texts()).toEqual([]);
    await elsewhere(TABLE[kind], TARGET[kind].id, fields(kind, day(DAY[kind]), true), true);
    server.refusal.current = null;
    await cleared(kind);
    await press();
    await elsewhere(kind === "step" ? "bits" : TABLE[kind], kind === "step" ? TASK : TARGET[kind].id, { deleted_at: 9 }, true);
    refuse("invalid");
    await answer();
    expect(texts()).toEqual([]);
  });

  it("after a lost answer goes when it was kept or that is not known, and can be tried again when it was not", async () => {
    await cleared(kind);
    await press();
    last().lose();
    await settle();
    expect(texts()).toEqual([failedText(kind)]);
    await press();
    last().commit();
    last().lose();
    await settle();
    expect([texts(), row(kind)[0]]).toEqual([[], day(DAY[kind])]);
    await cleared(kind);
    await press();
    last().commit();
    server.fetchSnapshot.mockRejectedValueOnce(new Error("down"));
    last().lose();
    await settle();
    expect(texts()).toEqual([]);
  });

  it("offline stays with its button for another 6 seconds, and reads nothing", async () => {
    await cleared(kind);
    await settle(5_000);
    offline.is = true;
    const reads = server.fetchSnapshot.mock.calls.length;
    await press();
    expect([sent().length, texts(), reportOfflineWrite.mock.calls.length, server.fetchSnapshot.mock.calls.length]).toEqual([1, [CLEARED[kind]], 1, reads]);
    await settle(5_900);
    offline.is = false;
    await press();
    await answer();
    expect([texts(), row(kind)[0]]).toEqual([[], day(DAY[kind])]);
  });

  it("says nothing once the account was left", async () => {
    await cleared(kind);
    const read = holdReads();
    await press();
    act(() => server.snapshot.reset());
    await read();
    expect([sent().length, texts()]).toEqual([1, []]);
  });

  it("is told in English", async () => {
    useLocaleStore.setState({ language: "en" });
    await clear(kind);
    await answer();
    const word = kind === "step" ? "date" : "due date";
    expect(texts()).toEqual([`Cleared the ${word} of '${TITLE[kind]}'`]);
    refuse("invalid");
    await press();
    await answer();
    expect(texts()).toEqual([`Couldn't bring back the ${word} of '${TITLE[kind]}'`]);
    expect(toasts()[0].action?.label).toBe("Retry");
  });
});

describe("later than its parent by then", () => {
  it.each([
    ["task", "nodes", ITEM, "프로젝트 마감보다 늦어 'Task'의 마감을 되돌리지 못했어요"],
    ["step", "bits", TASK, "할 일 마감보다 늦어 'Step'의 날짜를 되돌리지 못했어요"],
  ] as const)("a %s is refused, with its reason and without 재시도", async (kind, table, parent, text) => {
    await cleared(kind);
    await elsewhere(table, parent, { deadline: day(19) });
    await press();
    expect(sent()).toHaveLength(2);
    await answer();
    expect([texts(), toasts()[0].action, row(kind)[0]]).toEqual([[text], undefined, null]);
  });
  it("a project is not held to the one above, as by a drop", async () => {
    await cleared("project");
    await elsewhere("nodes", ITEM, { deadline: day(19) });
    await press();
    await answer();
    expect([texts(), row("project")]).toEqual([[], [day(23), true]]);
  });
});

it("asks nothing about what is later inside, and leaves it", async () => {
  await cleared("task");
  await elsewhere("chunks", STEP, { time: day(25) });
  await press();
  await answer();
  expect([row("task"), row("step")]).toEqual([[day(22), true], [day(25), true]]);
});

it("keeps a toast for each of two items, and only the last one of the same item", async () => {
  await cleared("task");
  await clear("step");
  await answer();
  expect(texts()).toEqual([CLEARED.task, CLEARED.step]);
  void redate("task", 21);
  await settle();
  await answer();
  await clear("task");
  await answer();
  expect(texts()).toEqual([CLEARED.step, CLEARED.task]);
  await press(1);
  await answer();
  expect([texts(), row("task")]).toEqual([[CLEARED.step], [day(21), true]]);
});

it.each(["task", "step"] as const)("keeps 재시도 of a %s after a press on the bin of its undated row", async (kind) => {
  await cleared(kind);
  refuse("invalid");
  await press();
  await answer();
  server.refusal.current = null;
  await clear(kind);
  expect([sent().length, texts()]).toEqual([2, [failedText(kind)]]);
  await press();
  await answer();
  expect([texts(), row(kind)[0]]).toEqual([[], day(DAY[kind])]);
});

describe("dates that wait", () => {
  const waitForAccount = (n: number) => {
    const due = { deadline: day(n), deadlineAllDay: true };
    waitingDues.set(TASK, { due, sent: Promise.resolve(false) });
    showTask(TASK, due);
  };
  it("a task's that was not sent is dropped by the clear, which brings back the stored one", async () => {
    waitForAccount(29);
    await cleared("task");
    expect([waitingDues.size, getShownTasks().size]).toEqual([0, 0]);
    await press();
    await answer();
    expect(row("task")).toEqual([day(22), true]);
  });
  it("a task's that waits is kept by an Undo", async () => {
    await cleared("task");
    waitForAccount(25);
    await press();
    expect([sent().length, texts(), getShownTasks().get(TASK)?.deadline]).toEqual([1, [], day(25)]);
    await clear("task");
  });
  it("a task's Undo still works after a date that waited was dropped", async () => {
    await cleared("task");
    waitForAccount(29);
    await clear("task");
    expect([sent().length, texts(), waitingDues.size]).toEqual([1, [CLEARED.task], 0]);
    await press();
    await answer();
    expect(row("task")).toEqual([day(22), true]);
  });
  it("a task without a stored one only loses what waited, without a word", async () => {
    await elsewhere("bits", TASK, { deadline: null, deadline_all_day: false }, true);
    waitForAccount(25);
    await clear("task");
    expect([waitingDues.size, getShownTasks().size, sent(), texts()]).toEqual([0, 0, [], []]);
  });
  it("a step's that waits for its place goes with the clear, which brings back the stored one; a newer one that waits stays", async () => {
    await elsewhere("chunks", STEP, { order: 0 }, true);
    server.rows.chunks.set(SUB, { ...server.rows.chunks.get(STEP)!, id: SUB, title: "Other", time: day(21), order: 1 });
    await server.snapshot.refetch();
    const release = stepQueue(TASK).hold();
    giveStep(22);
    await settle();
    expect(sent()).toEqual([]);
    await cleared("step");
    expect(sent()).toHaveLength(1);
    giveStep(22);
    await settle();
    await press();
    expect([sent().length, texts(), getShownSteps().get(STEP)?.deadline]).toEqual([1, [], day(22)]);
    release();
    await settle();
    await answer();
    expect(row("step")[0]).toBe(day(22));
  });
  it("another step's date that waits for its place is not lost by an Undo that is not sent", async () => {
    server.rows.chunks.set(SUB, { ...server.rows.chunks.get(STEP)!, id: SUB, title: "Other", time: day(18), order: 1 });
    await elsewhere("chunks", STEP, { order: 0 }, true);
    await cleared("step");
    server.rows.chunks.set(OTHER_STEP, { ...server.rows.chunks.get(STEP)!, id: OTHER_STEP, title: "Third", time: day(17), order: 2 });
    await server.snapshot.refetch();
    const release = stepQueue(TASK).hold();
    giveStepDate(stepQueue(TASK).choose(OTHER_STEP), { bitId: TASK, due: { deadline: day(16), deadlineAllDay: true }, takesPlace: true, agreed: null, language: "ko", actions: chunkActions });
    await settle();
    await elsewhere("chunks", STEP, { time: day(19), time_all_day: true });
    await press();
    expect([texts(), getShownSteps().get(OTHER_STEP)?.deadline]).toEqual([[], day(16)]);
    release();
    await settle();
    await answer();
    expect(server.rows.chunks.get(OTHER_STEP)!.time).toBe(day(16));
  });
  it("a step's Undo waits for its task's date, and is judged by it", async () => {
    await cleared("step");
    await elsewhere("bits", TASK, { deadline: day(19) }, true);
    let go!: () => void;
    waitingDues.set(TASK, { due: { deadline: day(25), deadlineAllDay: true }, sent: new Promise((resolve) => (go = () => (waitingDues.delete(TASK), resolve(true)))) });
    await press();
    expect(sent()).toHaveLength(1);
    await elsewhere("bits", TASK, { deadline: day(25) }, true);
    go();
    await settle();
    await answer();
    expect([texts(), row("step")[0]]).toEqual([[], day(20)]);
  });
});

it("stands on its day from the press on, and a promotion of the task waits for it", async () => {
  await cleared("task");
  const read = holdReads();
  await press();
  expect(getShownTasks().get(TASK)).toEqual({ deadline: day(22), deadlineAllDay: true });
  const waited = vi.fn();
  void afterWaitingDue(TASK).then(waited);
  await settle();
  expect(waited).not.toHaveBeenCalled();
  await read();
  expect(waited).toHaveBeenCalledWith(true);
  await answer();
});

it("leaves the order of the steps alone", async () => {
  server.rows.chunks.set(SUB, { ...server.rows.chunks.get(STEP)!, id: SUB, title: "Other", time: day(18), order: 0 });
  await elsewhere("chunks", STEP, { order: 1 }, true);
  const orders = () => [...server.rows.chunks.values()].map(({ id, order }) => [id, order]);
  const before = orders();
  await cleared("step");
  await press();
  await answer();
  expect([orders(), texts()]).toEqual([before, []]);
});

const OTHER_STEP = "00000000-0000-4000-8000-000000000045";
