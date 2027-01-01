import "@testing-library/jest-dom/vitest";
import { act, cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { addDays, startOfDay } from "date-fns";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { ITEM, OTHER, setup, STEP, SUB, TASK } from "@/lib/db/pull-server-test-utils";
import { leaveOpenWindow } from "@/lib/open-window";
import { useLocaleStore } from "@/stores/locale-store";
import { useQuickCaptureStore } from "@/stores/quick-capture-store";
import { CreateDialogs } from "./create-dialogs";

// The pulling window over an edit window (SPEC The pulling window; Create and edit windows, Editing), with the real
// window, hooks and store in Korean, to a server that counts requests.

type Server = Awaited<ReturnType<typeof setup>>;
let server: Server;
const offline = vi.hoisted(() => ({ is: false }));
const toast = vi.hoisted(() => vi.fn());
/** Holds what is inside the item back, as a slow first read would. */
const reading = vi.hoisted(() => ({ hold: null as Promise<void> | null }));
vi.mock("next/navigation", () => ({ usePathname: () => "/", useSearchParams: () => new URLSearchParams(), useRouter: () => ({ push: vi.fn(), replace: vi.fn() }) }));
vi.mock("@/lib/feedback/toast", () => ({ showToast: toast, showToastIn: toast, showNamedToast: toast, showActionToast: toast }));
vi.mock("@/lib/db/datastore", () => ({ getDataStore: async () => server.store, liveRead: (read: never) => server.store.liveRead(read) }));
vi.mock("@/lib/auth/session", () => ({ getSessionController: () => ({ store: server.snapshot }) }));
vi.mock("@/lib/db/connection", () => ({ getConnectionMonitor: () => ({ isOffline: () => offline.is }) }));
vi.mock("@/lib/launcher-open", async (original) => ({ ...(await original<object>()), dropUnseenAnswers: vi.fn() }));
vi.mock("@/lib/utils/read-inside", async (original) => {
  const real = await original<typeof import("@/lib/utils/read-inside")>();
  return { readInside: async (...args: Parameters<typeof real.readInside>) => (await reading.hold, real.readInside(...args)) };
});

// A Monday, whatever day the suite runs: on a Saturday the list has no 일주일 뒤 (SPEC, The date button).
const NOW = new Date(2027, 0, 4, 10);
const at = (days: number, hour?: number) => addDays(startOfDay(NOW), days).setHours(hour ?? 0);
const due = (days: number, hour?: number) => ({ deadline: at(days, hour), deadline_all_day: hour === undefined });
const wait = (ms = 0) => act(() => new Promise<void>((done) => setTimeout(done, ms)));
const elsewhere = async (table: "nodes" | "bits" | "chunks", id: string, values: object) => {
  server.elsewhere(table, id, values as never);
  await act(() => server.snapshot.refetch());
  await wait();
};
const press = async (target: Element, key: object = {}) => {
  await act(async () => {
    fireEvent.pointerDown(target);
    fireEvent.pointerUp(target);
    fireEvent.click(target, key);
  });
  await wait(60);
};
const openEdit = async (kind: "node" | "bit", id: string) => {
  const view = server.snapshot.getState().view;
  act(() => useQuickCaptureStore.getState().openEditWindow({ kind, ...(kind === "node" ? view.nodes : view.bits).get(id)! } as never));
  await wait();
};
const pill = (n = 0) => document.querySelectorAll<HTMLElement>('[data-slot="item-window"] [data-slot="deadline-pill"]')[n];
const pick = async (name: RegExp) => {
  pill().focus();
  await press(pill());
  await press(screen.getByRole("menuitemradio", { name }));
};
const WEEK = /^일주일 뒤/;
const TODAY = /^오늘/;
const typeHour = async (hour: string) => {
  await press(pill(1));
  fireEvent.change(screen.getByLabelText("시"), { target: { value: hour } });
};
/** The open question; another may still fade out. */
const question = () => {
  const open = document.querySelectorAll<HTMLElement>('[role="alertdialog"][data-state="open"]');
  expect(open.length).toBeLessThan(2);
  return open[0] ?? null;
};
const isPull = () => question()?.dataset.kind === "pull";
const rows = () => within(question()).getAllByRole("checkbox").map((row) => row.querySelector('[data-slot="pull-name"]')!.textContent);
const answer = async (name: string | RegExp) => press(within(question()).getByRole("button", { name }));
const uncheck = async (name: RegExp) => press(within(question()).getByRole("checkbox", { name }));
const escape = async () => {
  await act(async () => void fireEvent.keyDown(document.activeElement ?? document.body, { key: "Escape" }));
  await wait();
};
const dialog = () => document.querySelector('[data-slot="item-window"][data-state="open"]');
const title = () => screen.getByLabelText<HTMLTextAreaElement>("제목");
const type = (value: string) => fireEvent.change(title(), { target: { value } });
const saveButton = () => [...document.querySelectorAll('[data-slot="item-foot"] button')].at(-1)!;
const save = () => press(saveButton());
const args = () => server.requests.map(({ args }) => args);
const reply = async (how: "answer" | "lose" = "answer") => {
  await act(async () => server.requests.at(-1)![how]());
  await wait(20);
};
const refuse = () => (server.refusal.current = { status: "rejected", result: null, changes: {}, rejection: { code: "invalid_input" } } as never);
const project = (id: string, values: object) => server.rows.nodes.set(id, { ...server.rows.nodes.get(SUB)!, id, title: "여행", parent_id: null, level: 0, x: 5, ...values });
const alone = /만 조정$/;

/** 이사 is due in 14 days; in it 우편물 in 12 with 주소 적기 in 11, and 짐 싸기 in 13. */
beforeEach(async () => {
  vi.useFakeTimers({ now: NOW, toFake: ["Date"] });
  vi.stubGlobal("ResizeObserver", class { observe() {} unobserve() {} disconnect() {} });
  offline.is = false;
  reading.hold = null;
  useLocaleStore.setState({ language: "ko" });
  server = await setup();
  server.elsewhere("nodes", ITEM, { title: "이사", x: 1, ...due(14) });
  server.elsewhere("nodes", SUB, { title: "짐 싸기", ...due(13) });
  server.elsewhere("bits", TASK, { title: "우편물", ...due(12) });
  server.elsewhere("chunks", STEP, { title: "주소 적기", time: at(11), time_all_day: true });
  await act(() => server.snapshot.refetch());
  render(<CreateDialogs />);
});
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  vi.clearAllMocks();
  useQuickCaptureStore.setState({ activeOverlay: null, createDialog: null });
  vi.useRealTimers();
});

describe("an earlier date in an edit window", () => {
  it("asks once, writes nothing then, and 저장 sends the title, the date and what was checked in one request", async () => {
    await openEdit("node", ITEM);
    type("이사 2");
    await pick(WEEK);
    expect(isPull()).toBe(true);
    expect(question()).toHaveTextContent("프로젝트 '이사 2'의 마감일이");
    expect(rows()).toEqual(["우편물", "주소 적기", "짐 싸기"]);
    await uncheck(/^짐 싸기/);
    await answer("함께 조정");
    expect(question()).toBeNull();
    expect(dialog()).not.toBeNull();
    expect(pill()).toHaveFocus();
    expect(args()).toEqual([]);
    await save();
    expect(args()).toHaveLength(1);
    expect(args()[0]).toMatchObject({ p_id: ITEM, p_changes: { title: "이사 2", ...due(7) } });
    expect(args()[0].p_pull).toEqual({ bits: [{ id: TASK, ...due(7) }], chunks: [{ id: STEP, time: at(7), time_all_day: true }] });
    await reply();
    expect(dialog()).toBeNull();
  });
  it("lists the later steps of a task", async () => {
    await openEdit("bit", TASK);
    await pick(WEEK);
    expect(rows()).toEqual(["주소 적기"]);
    await answer("함께 조정");
    await save();
    expect(args()).toMatchObject([{ p_id: TASK, p_changes: due(7), p_pull: { chunks: [{ id: STEP, time: at(7) }] } }]);
  });
  it("moves the item alone when that is the answer", async () => {
    await openEdit("node", ITEM);
    await pick(WEEK);
    await answer(alone);
    await save();
    expect(question()).toBeNull();
    expect(args()).toHaveLength(1);
    expect(args()[0]).not.toHaveProperty("p_pull");
  });
  it("is asked about for an item without a date, and by a new name when the title is empty", async () => {
    await elsewhere("nodes", ITEM, { deadline: null, deadline_all_day: false });
    await openEdit("node", ITEM);
    type("");
    await pick(WEEK);
    expect(isPull()).toBe(true);
    expect(question()).toHaveTextContent(/^새 프로젝트의 마감일이/);
    expect(screen.getByRole("button", { name: "새 프로젝트만 조정" })).toBeVisible();
  });
  it.each(["Esc", "×"])("is taken back by %s, and the new title stays", async (way) => {
    await openEdit("node", ITEM);
    type("이사 2");
    await pick(WEEK);
    if (way === "Esc") await escape();
    else await answer("마감일 바꾸기 그만두기");
    expect(question()).toBeNull();
    expect(dialog()).not.toBeNull();
    expect(title()).toHaveValue("이사 2");
    await save();
    expect(args()[0].p_changes).toEqual({ title: "이사 2" });
  });
  it("asks nothing for a later date, a cleared one, or when nothing inside is later", async () => {
    await openEdit("node", SUB);
    await pick(WEEK);
    expect(question()).toBeNull();
    await save();
    await reply();
    await elsewhere("nodes", ITEM, due(3));
    await openEdit("node", ITEM);
    await pick(WEEK);
    expect(question()).toBeNull();
    await press(screen.getByRole("button", { name: "마감 지우기" }));
    expect(question()).toBeNull();
  });
});

describe("the answer", () => {
  it("lapses with another date, which asks again", async () => {
    await openEdit("node", ITEM);
    await pick(WEEK);
    await uncheck(/^짐 싸기/);
    await answer("함께 조정");
    await pick(TODAY);
    expect(rows()).toHaveLength(3);
    await answer("함께 조정");
    await save();
    expect(args()[0]).toMatchObject({ p_changes: due(0), p_pull: { nodes: [{ id: SUB }] } });
  });
  it("does not come back with its date after another one that asked nothing", async () => {
    await openEdit("node", ITEM);
    await pick(WEEK);
    await answer(alone);
    await press(screen.getByRole("button", { name: "마감 지우기" }));
    await pick(WEEK);
    expect(isPull()).toBe(true);
  });
  it("comes back with its date when the next one is given up", async () => {
    await openEdit("node", ITEM);
    await pick(WEEK);
    await uncheck(/^짐 싸기/);
    await answer("함께 조정");
    await pick(TODAY);
    await escape();
    await save();
    expect(question()).toBeNull();
    expect(args()[0]).toMatchObject({ p_changes: due(7), p_pull: { bits: [{ id: TASK }] } });
    expect(args()[0].p_pull).not.toHaveProperty("nodes");
  });
  it("is something to lose, and 버리기 leaves every date", async () => {
    await openEdit("node", ITEM);
    await pick(WEEK);
    await answer("함께 조정");
    // Without it nothing else would be left: another tab gives the project the same date.
    await elsewhere("nodes", ITEM, due(7));
    await escape();
    expect(question()).toHaveAccessibleName("바꾼 내용을 버릴까요?");
    await answer("버리기");
    expect(dialog()).toBeNull();
    expect(args()).toEqual([]);
  });
  it("is sent also when another tab gave the item the same date", async () => {
    await openEdit("node", ITEM);
    await pick(WEEK);
    await answer("함께 조정");
    await elsewhere("nodes", ITEM, due(7));
    await save();
    expect(args()).toMatchObject([{ p_changes: due(7), p_pull: { bits: [{ id: TASK }] } }]);
  });
  it("is kept for the next press after a refused save, and after one offline", async () => {
    await openEdit("node", ITEM);
    await pick(WEEK);
    await answer("함께 조정");
    refuse();
    await save();
    await reply();
    server.refusal.current = null;
    expect(dialog()).not.toBeNull();
    offline.is = true;
    await save();
    expect(args()).toHaveLength(1);
    offline.is = false;
    await save();
    expect(question()).toBeNull();
    expect(args()[1]).toEqual(args()[0]);
  });
  it("is over once a save without an answer turns out to be there", async () => {
    await openEdit("node", ITEM);
    await pick(WEEK);
    await answer("함께 조정");
    await save();
    server.fetchSnapshot.mockRejectedValueOnce(new Error("network"));
    await reply("lose");
    expect(dialog()).not.toBeNull();
    server.requests[0].commit();
    await act(() => server.snapshot.refetch());
    await wait();
    await escape();
    expect(dialog()).toBeNull();
    expect(args()).toHaveLength(1);
  });
  it("is not over while what it moves along is still as it was", async () => {
    await openEdit("node", ITEM);
    await pick(WEEK);
    await answer("함께 조정");
    await save();
    server.fetchSnapshot.mockRejectedValueOnce(new Error("network"));
    await reply("lose");
    await elsewhere("nodes", ITEM, due(7));
    await escape();
    expect(question()).toHaveAccessibleName("바꾼 내용을 버릴까요?");
  });
  it("leaves alone what became late meanwhile without being shown", async () => {
    await elsewhere("nodes", SUB, due(2));
    await openEdit("node", ITEM);
    await pick(WEEK);
    expect(rows()).toEqual(["우편물", "주소 적기"]);
    await answer("함께 조정");
    await elsewhere("nodes", SUB, due(13));
    await save();
    expect(question()).toBeNull();
    expect(args()[0].p_pull).not.toHaveProperty("nodes");
  });
});

describe("저장 before the question could come", () => {
  beforeEach(async () => {
    await elsewhere("nodes", ITEM, due(12, 15));
    await elsewhere("nodes", SUB, due(2));
    await elsewhere("bits", TASK, due(12, 14));
    await elsewhere("chunks", STEP, { time: null, time_all_day: false });
  });
  const ways: [string, () => Promise<void>][] = [
    ["저장", save],
    ["⌘Enter", async () => {
      await act(async () => void fireEvent.keyDown(screen.getByLabelText("시"), { key: "Enter", metaKey: true }));
      await wait(60);
    }],
  ];
  it.each(ways)("asks then, once, and goes on with that save: %s", async (_name, go) => {
    await openEdit("node", ITEM);
    type("이사 2");
    await typeHour("10");
    expect(question()).toBeNull();
    await go();
    expect(rows()).toEqual(["우편물"]);
    expect(args()).toEqual([]);
    await answer("함께 조정");
    expect(args()).toMatchObject([{ p_changes: { title: "이사 2", ...due(12, 10) }, p_pull: { bits: [{ id: TASK, ...due(12, 10) }] } }]);
    await reply();
    expect(dialog()).toBeNull();
  });
  it.each(ways)("saves nothing when the time is given up, which comes back: %s", async (_name, go) => {
    await openEdit("node", ITEM);
    type("이사 2");
    await typeHour("10");
    await go();
    await escape();
    expect(args()).toEqual([]);
    expect(pill(1)).toHaveTextContent("오후 3:00");
    await save();
    expect(args()[0].p_changes).toEqual({ title: "이사 2" });
  });
  it("asks about what became late after the date was chosen, and goes back to the item's own date", async () => {
    await elsewhere("bits", TASK, due(2));
    await openEdit("node", ITEM);
    await pick(WEEK);
    expect(question()).toBeNull();
    await elsewhere("bits", TASK, due(11));
    await save();
    expect(rows()).toEqual(["우편물"]);
    await escape();
    expect(args()).toEqual([]);
    await save();
    expect(dialog()).toBeNull();
    expect(args()).toEqual([]);
  });
  it("has the focus on 함께 조정, also when no small window was open", async () => {
    await elsewhere("bits", TASK, due(2));
    await openEdit("node", ITEM);
    await pick(WEEK);
    await elsewhere("bits", TASK, due(11));
    await wait(300);
    (saveButton() as HTMLElement).focus();
    await save();
    expect(isPull()).toBe(true);
    expect(within(question()).getByRole("button", { name: "함께 조정" })).toHaveFocus();
  });
  it("asks once for a time finished before it", async () => {
    await openEdit("node", ITEM);
    await typeHour("10");
    await act(async () => void fireEvent.keyDown(screen.getByLabelText("시"), { key: "Enter" }));
    await wait(60);
    expect(rows()).toEqual(["우편물"]);
    await escape();
    expect(pill(1)).toHaveTextContent("오후 3:00");
  });
  it("asks about a chosen date once what is inside was read", async () => {
    let go!: () => void;
    reading.hold = new Promise((resolve) => (go = resolve));
    await openEdit("node", ITEM);
    await pick(TODAY);
    expect(question()).toBeNull();
    await act(async () => go());
    await wait();
    expect(rows()).toEqual(["우편물", "짐 싸기"]);
  });
  it("waits until what is inside was read", async () => {
    let go!: () => void;
    reading.hold = new Promise((resolve) => (go = resolve));
    await openEdit("node", ITEM);
    await pick(TODAY);
    expect(question()).toBeNull();
    await save();
    expect(args()).toEqual([]);
    await act(async () => go());
    await wait();
    expect(rows()).toEqual(["우편물", "짐 싸기"]);
    // The press on 저장 goes on with it.
    await answer("함께 조정");
    expect(args()).toHaveLength(1);
  });
});

describe("with the question about the parent's deadline", () => {
  beforeEach(() => elsewhere("nodes", ITEM, due(3)));

  it("comes after it, and both are in the one save", async () => {
    await openEdit("bit", TASK);
    await pick(WEEK);
    expect(isPull()).toBe(false);
    await answer("함께 조정");
    expect(isPull()).toBe(true);
    await answer("함께 조정");
    expect(question()).toBeNull();
    expect(pill()).toHaveFocus();
    await save();
    expect(args()).toMatchObject([{ p_changes: due(7), p_extend_parent: true, p_pull: { chunks: [{ id: STEP }] } }]);
  });
  it("does not come when that one takes the date back", async () => {
    await openEdit("bit", TASK);
    await pick(WEEK);
    await answer("취소");
    expect(question()).toBeNull();
    await save();
    expect(args()).toEqual([]);
  });
  it("takes the yes back too when it is given up", async () => {
    await openEdit("bit", TASK);
    await pick(WEEK);
    await answer("함께 조정");
    await escape();
    expect(question()).toBeNull();
    await pick(WEEK);
    expect(isPull()).toBe(false);
  });
  it("asks about the project that the task is in by the time it is answered, and keeps the answer", async () => {
    project(OTHER, due(2));
    await openEdit("bit", TASK);
    await pick(WEEK);
    await answer("함께 조정");
    await elsewhere("bits", TASK, { parent_id: OTHER });
    expect(isPull()).toBe(true);
    await answer("함께 조정");
    expect(isPull()).toBe(false);
    expect(question()).toHaveTextContent("여행");
    await answer("함께 조정");
    expect(question()).toBeNull();
    await save();
    expect(args()).toMatchObject([{ p_extend_parent: true, p_pull: { chunks: [{ id: STEP }] } }]);
    expect(args()[0].p_changes).toEqual(due(7));
  });
  it("gives the first date back with its answers when the project it is in by then is refused", async () => {
    project(OTHER, due(-1));
    await elsewhere("nodes", ITEM, due(14));
    await openEdit("bit", TASK);
    await pick(WEEK);
    await answer("함께 조정");
    await pick(TODAY);
    await elsewhere("bits", TASK, { parent_id: OTHER });
    await answer(alone);
    expect(question()).toHaveTextContent("여행");
    await answer("취소");
    await elsewhere("bits", TASK, { parent_id: ITEM });
    await save();
    expect(question()).toBeNull();
    expect(args()).toMatchObject([{ p_changes: due(7), p_pull: { chunks: [{ id: STEP, time: at(7) }] } }]);
  });
  it("comes in the same order at 저장, for a typed time", async () => {
    await elsewhere("nodes", ITEM, due(12, 9));
    await elsewhere("bits", TASK, due(12, 15));
    await elsewhere("chunks", STEP, { time: at(12, 14), time_all_day: false });
    await openEdit("bit", TASK);
    await typeHour("10");
    await save();
    expect(isPull()).toBe(false);
    await answer("함께 조정");
    expect(isPull()).toBe(true);
    expect(args()).toEqual([]);
    await answer("함께 조정");
    expect(args()).toMatchObject([{ p_changes: due(12, 10), p_extend_parent: true, p_pull: { chunks: [{ id: STEP, time: at(12, 10) }] } }]);
  });
  it("is asked again when another device made the project's date earlier, with the answer kept", async () => {
    await openEdit("bit", TASK);
    await elsewhere("nodes", ITEM, due(14));
    await pick(WEEK);
    await answer("함께 조정");
    server.elsewhere("nodes", ITEM, due(1));
    await save();
    await reply();
    expect(isPull()).toBe(false);
    expect(question()).not.toBeNull();
    await answer("함께 조정");
    expect(args()[1]).toMatchObject({ p_changes: due(7), p_extend_parent: true, p_pull: { chunks: [{ id: STEP }] } });
  });
});

describe("while it is open", () => {
  it("goes with the window when the item is trashed", async () => {
    await openEdit("node", ITEM);
    await pick(WEEK);
    await elsewhere("nodes", ITEM, { deleted_at: 5 });
    expect(question()).toBeNull();
    expect(dialog()).toBeNull();
  });
  it("keeps its list, and leaves out what another tab finished", async () => {
    await openEdit("node", ITEM);
    await pick(WEEK);
    await elsewhere("bits", TASK, { status: "complete" });
    expect(rows()).toHaveLength(3);
    await answer("함께 조정");
    await save();
    expect(args()[0].p_pull).toEqual({ nodes: [{ id: SUB, ...due(7) }] });
  });
  it("stays when another tab gives the item the same date, and its rows still go along with that save", async () => {
    await openEdit("node", ITEM);
    await pick(WEEK);
    await elsewhere("nodes", ITEM, due(7));
    expect(isPull()).toBe(true);
    await answer("함께 조정");
    await save();
    expect(args()).toMatchObject([{ p_changes: due(7), p_pull: { bits: [{ id: TASK }] } }]);
  });
  it("a toast's 열기 takes the date back, and asks only when something else is left", async () => {
    await openEdit("node", ITEM);
    await pick(WEEK);
    act(() => void leaveOpenWindow());
    await wait();
    expect(question()).toBeNull();
    expect(dialog()).toBeNull();
    await openEdit("node", ITEM);
    type("이사 2");
    await pick(WEEK);
    act(() => void leaveOpenWindow());
    await wait();
    expect(question()).toHaveAccessibleName("바꾼 내용을 버릴까요?");
    await answer("취소");
    expect(question()).toBeNull();
    await save();
    expect(args()[0].p_changes).toEqual({ title: "이사 2" });
  });
});

describe("opened again while an earlier save of it is on its way", () => {
  /** 이사 was sent to a week from now with everything inside; the window is open again on what that shows. */
  const reopen = async () => {
    await openEdit("node", ITEM);
    await pick(WEEK);
    await answer("함께 조정");
    await save();
    await escape();
    expect(dialog()).toBeNull();
    await openEdit("node", ITEM);
    await pick(TODAY);
    expect(rows()).toHaveLength(3);
  };
  const refuseFirst = async () => {
    refuse();
    await reply();
    server.refusal.current = null;
  };
  it("asks again with the true dates when that save is refused after the answer", async () => {
    await reopen();
    await answer("함께 조정");
    await refuseFirst();
    await save();
    expect(isPull()).toBe(true);
    expect(within(question()).getByRole("checkbox", { name: /^짐 싸기/ })).toHaveTextContent(String(new Date(at(13)).getDate()));
    await answer("함께 조정");
    expect(args()[1]).toMatchObject({ p_changes: due(0), p_pull: { nodes: [{ id: SUB }], bits: [{ id: TASK }], chunks: [{ id: STEP }] } });
  });
  it("asks again at once when it is refused while the question is open", async () => {
    await reopen();
    await uncheck(/^짐 싸기/);
    await refuseFirst();
    expect(isPull()).toBe(true);
    await answer("함께 조정");
    await save();
    expect(args()[1]).toMatchObject({ p_changes: due(0), p_pull: { nodes: [{ id: SUB }], bits: [{ id: TASK }] } });
  });
});

describe("with a new project or a colour in the same save", () => {
  beforeEach(async () => {
    project(OTHER, { ...due(20), title: "여행" });
    await act(() => server.snapshot.refetch());
    await wait();
  });
  const parentTo = async (name: RegExp) => {
    await press(screen.getByRole("button", { name: "변경" }));
    await press(screen.getAllByRole("option", { name })[0]);
  };
  it("sends the move, the date and the steps in one request", async () => {
    await openEdit("bit", TASK);
    await pick(WEEK);
    await answer("함께 조정");
    await parentTo(/^여행/);
    await save();
    expect(args()).toMatchObject([{ p_changes: { parent_id: OTHER, ...due(7) }, p_pull: { chunks: [{ id: STEP }] } }]);
  });
  it("sends a colour with what is pulled", async () => {
    await openEdit("node", ITEM);
    await press(screen.getByRole("radio", { name: "색 4" }));
    await pick(WEEK);
    await answer("함께 조정");
    await save();
    expect(args()[0].p_changes).toHaveProperty("color");
    expect(args()[0].p_pull).toMatchObject({ bits: [{ id: TASK }] });
  });
  it("keeps the yes about a project chosen after the date when a time is given up at 저장", async () => {
    await elsewhere("nodes", OTHER, due(2));
    await elsewhere("chunks", STEP, { time: at(7, 14), time_all_day: false });
    await openEdit("bit", TASK);
    await pick(WEEK);
    expect(question()).toBeNull();
    await parentTo(/^여행/);
    await answer("함께 조정");
    await typeHour("10");
    await save();
    expect(isPull()).toBe(true);
    await escape();
    await save();
    expect(question()).toBeNull();
    expect(args()).toMatchObject([{ p_changes: { parent_id: OTHER, ...due(7) }, p_extend_parent: true }]);
  });
  it("leaves a project chosen by the press that closed the time window when the time is given up", async () => {
    await elsewhere("bits", TASK, due(12, 15));
    await elsewhere("chunks", STEP, { time: at(12, 14), time_all_day: false });
    await openEdit("bit", TASK);
    await press(screen.getByRole("button", { name: "변경" }));
    await typeHour("10");
    const row = screen.getAllByRole("option", { name: /^여행/ })[0];
    fireEvent.pointerDown(row);
    await new Promise((done) => setTimeout(done, 5));
    fireEvent.pointerUp(row);
    fireEvent.click(row);
    await wait(120);
    expect(isPull()).toBe(true);
    await escape();
    await save();
    expect(args()[0].p_changes).toHaveProperty("parent_id", OTHER);
    expect(args()[0].p_changes).not.toHaveProperty("deadline");
  });
});

it("a save that waits for what is inside is given up when the window is left", async () => {
  let go!: () => void;
  reading.hold = new Promise((resolve) => (go = resolve));
  await elsewhere("nodes", SUB, due(-1));
  await elsewhere("bits", TASK, due(-1));
  await openEdit("node", ITEM);
  await pick(TODAY);
  await save();
  await escape();
  expect(question()).toHaveAccessibleName("바꾼 내용을 버릴까요?");
  await act(async () => go());
  await wait();
  expect(args()).toEqual([]);
});
