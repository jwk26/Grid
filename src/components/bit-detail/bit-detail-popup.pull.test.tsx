import "@testing-library/jest-dom/vitest";
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { addDays, format, startOfDay } from "date-fns";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { toastCopy } from "@/lib/copy/feedback";
import { markReported } from "@/lib/db/write-failure";
import { ITEM, OTHER, setup, STEP, SUB, TASK } from "@/lib/db/pull-server-test-utils";

// The task window's date and its later steps, through the real hooks and store, to a server that counts requests
// (SPEC Bit Detail Popup, Deadline; The pulling window).

type Server = Awaited<ReturnType<typeof setup>>;
let server: Server;
const params = vi.hoisted(() => ({ current: new URLSearchParams() }));
const router = vi.hoisted(() => ({ replace: vi.fn(), push: vi.fn() }));
const showToast = vi.hoisted(() => vi.fn());
vi.mock("next/navigation", () => ({ useSearchParams: () => params.current, useRouter: () => router, usePathname: () => "/" }));
vi.mock("@/lib/feedback/toast", () => ({ showToast, showToastIn: showToast, showNamedToast: showToast, showActionToast: showToast }));
vi.mock("@/lib/db/datastore", () => ({
  getDataStore: async () => server.store,
  liveRead: (read: never) => server.store.liveRead(read),
}));
const offline = vi.hoisted(() => ({ is: false }));
const reportOfflineWrite = vi.hoisted(() => vi.fn());
vi.mock("@/lib/auth/session", async (original) => ({ ...(await original<object>()), getSessionController: () => ({ store: server.snapshot }) }));
vi.mock("@/lib/db/connection", async (original) => ({ ...(await original<object>()), getConnectionMonitor: () => ({ isOffline: () => offline.is }) }));
vi.mock("@/lib/feedback/offline-write", async (original) => ({ ...(await original<object>()), reportOfflineWrite }));
const { BitDetailPopup } = await import("./bit-detail-popup");
const { promoteBit } = await import("@/hooks/use-promote-bit");
const { getShownTasks, showTask, takeNewDue } = await import("@/hooks/waiting-due");

// A Monday, whatever day the suite runs: on a Saturday the list has no 일주일 뒤 (SPEC, The date button).
const NOW = new Date(2027, 0, 4, 10);
const at = (days: number, hour?: number) => addDays(startOfDay(NOW), days).setHours(hour ?? 0);
const due = (days: number, hour?: number) => ({ deadline: at(days, hour), deadline_all_day: hour === undefined });
const wait = (ms = 0) => act(() => new Promise<void>((done) => setTimeout(done, ms)));

/** The task is due in 12 days, one step of it in 11, in a project due on `project`. */
async function show({ task = due(12), project = due(14) as object }: { task?: object; project?: object } = {}) {
  server = await setup();
  server.elsewhere("nodes", ITEM, { title: "이사", ...project });
  server.elsewhere("bits", TASK, { title: "문구 쓰기", ...task });
  server.elsewhere("chunks", STEP, { title: "초안", time: at(11), time_all_day: true });
  await act(() => server.snapshot.refetch());
  params.current = new URLSearchParams({ bit: TASK });
  const view = render(<BitDetailPopup />);
  await wait();
  return view;
}
const elsewhere = async (table: "nodes" | "bits" | "chunks", id: string, values: object) => {
  server.elsewhere(table, id, values as never);
  await act(() => server.snapshot.refetch());
  await wait();
};
const click = (target: Element) => act(async () => {
  fireEvent.pointerDown(target);
  fireEvent.pointerUp(target);
  fireEvent.click(target);
});
const button = (name: string | RegExp) => screen.getByRole("button", { name });
const dateButton = () => document.querySelector<HTMLElement>('[data-slot="task-meta"] [data-slot="deadline-pill"]')!;
const choose = async (name: RegExp) => {
  dateButton().focus();
  await click(dateButton());
  await click(screen.getByRole("menuitemradio", { name }));
  await wait();
};
const typeHour = async (hour: string) => {
  await click(document.querySelectorAll('[data-slot="task-meta"] [data-slot="deadline-pill"]')[1]);
  await act(async () => void fireEvent.change(screen.getByLabelText("시"), { target: { value: hour } }));
};
/** The open one: another may still fade out. */
const open = () => [...document.querySelectorAll<HTMLElement>('[role="alertdialog"][data-state="open"]')];
const sent = () => server.requests.map(({ args }) => args);
/** The project's date was moved to today in another tab: the server refuses, with the project's row as it is. */
const refuseByProject = () => {
  const project = server.elsewhere("nodes", ITEM, due(0));
  server.refusal.current = { status: "rejected", result: null, changes: { nodes: { upserted: [project], deleted: [] } }, rejection: { code: "deadline_exceeds_parent", table: "nodes" } } as never;
};

beforeEach(() => {
  vi.useFakeTimers({ now: NOW, toFake: ["Date"] });
  vi.stubGlobal("ResizeObserver", class { observe() {} unobserve() {} disconnect() {} });
});
afterEach(async () => {
  cleanup();
  offline.is = false;
  await new Promise((done) => setTimeout(done, 510));
  vi.clearAllMocks();
  vi.unstubAllGlobals();
  vi.useRealTimers();
});

describe("the task window's later steps", () => {
  it("are asked about, and move with the task in one request, with the focus back on the date", async () => {
    await show();
    await choose(/^내일/);
    expect(server.requests).toHaveLength(0);
    expect(open()).toHaveLength(1);
    expect(open()[0]).toHaveTextContent("할 일 '문구 쓰기'의 마감일이");
    expect(open()[0]).toHaveTextContent("마감일보다 늦은 '초안'이 있어요.");
    expect(button("함께 조정")).toHaveFocus();
    await click(button("함께 조정"));
    await wait(150);
    expect(sent()).toMatchObject([{ p_id: TASK, p_changes: { deadline: at(1) }, p_pull: { chunks: [{ id: STEP, time: at(1), time_all_day: true }] } }]);
    expect(open()).toHaveLength(0);
    expect(dateButton()).toHaveFocus();
  });

  it("keep every date after `×`, and stay as they are when the task alone moves", async () => {
    await show();
    const before = dateButton().textContent;
    await choose(/^내일/);
    expect(dateButton().textContent).not.toBe(before);
    await click(button("마감일 바꾸기 그만두기"));
    expect(dateButton().textContent).toBe(before);
    expect(server.requests).toHaveLength(0);
    await choose(/^내일/);
    await click(button("'문구 쓰기'만 조정"));
    await wait();
    expect(sent()).toMatchObject([{ p_changes: { deadline: at(1) } }]);
    expect(sent()[0].p_pull).toBeUndefined();
  });

  it("are not asked about for a later date, and one changed meanwhile is left as it is", async () => {
    await show();
    await choose(/^내일/);
    await elsewhere("chunks", STEP, { time: at(5) });
    await click(button("함께 조정"));
    await wait();
    expect(sent()[0].p_pull).toBeUndefined();
  });

  it("are read once the press that ended a typed time is over: one that it finished is not asked about", async () => {
    await show({ task: due(11) });
    await typeHour("8");
    await act(async () => {
      fireEvent.pointerDown(document.body);
      fireEvent.pointerUp(document.body);
    });
    // What the press's click does.
    server.elsewhere("chunks", STEP, { status: "complete" });
    await server.snapshot.refetch();
    await act(async () => void fireEvent.click(document.body));
    await wait(60);
    expect(open()).toHaveLength(0);
    expect(sent()).toMatchObject([{ p_changes: { deadline: at(11, 8) } }]);
  });

  it("close a menu that would keep the keys", async () => {
    await show({ task: due(11) });
    await typeHour("8");
    // The menu takes the focus, which ends the typing.
    await act(async () => void fireEvent.keyDown(button("더 보기"), { key: "Enter" }));
    await wait(60);
    expect(open()).toHaveLength(1);
    expect(document.querySelector('[role="menu"][data-state="open"]')).toBeNull();
  });

  it("go with the window when the task goes away or another one opens", async () => {
    const view = await show();
    await choose(/^내일/);
    params.current = new URLSearchParams();
    view.rerender(<BitDetailPopup />);
    await wait();
    params.current = new URLSearchParams({ bit: TASK });
    view.rerender(<BitDetailPopup />);
    await wait();
    expect(open()).toHaveLength(0);
    expect(server.requests).toHaveLength(0);
  });
});

describe("the question about the project, and then the one about the steps", () => {
  // Without a deadline of its own: later than the project's, earlier than the step's.
  const first = { task: { deadline: null, deadline_all_day: false }, project: due(0) };

  it("come one after the other, and both answers go in one request", async () => {
    await show(first);
    await choose(/^내일/);
    expect(open()).toHaveLength(1);
    expect(open()[0]).toHaveTextContent("상위 프로젝트 '이사'의 마감일도 함께 조정할까요?");
    await click(button("함께 조정"));
    await wait(20);
    expect(server.requests).toHaveLength(0);
    expect(open()).toHaveLength(1);
    expect(open()[0]).toHaveTextContent("마감일보다 늦은 '초안'이 있어요.");
    expect(open()[0]).toContainElement(document.activeElement as HTMLElement);
    await click(open()[0].querySelector<HTMLElement>('[data-variant="default"]')!);
    await wait(250);
    expect(sent()).toMatchObject([{ p_extend_parent: true, p_changes: { deadline: at(1) }, p_pull: { chunks: [{ id: STEP }] } }]);
    expect(dateButton()).toHaveFocus();
  });

  it("judge the steps by the task's date as it is after the first question", async () => {
    await show({ task: due(5), project: due(6) });
    server.elsewhere("chunks", STEP, { time: at(5) });
    await act(() => server.snapshot.refetch());
    await choose(/^일주일 뒤/);
    expect(open()[0]).toHaveTextContent("상위 프로젝트 '이사'의 마감일도");
    // Another tab moves the task, its step and so the way of the change: 7 days is earlier now.
    server.elsewhere("chunks", STEP, { time: at(12) });
    await elsewhere("bits", TASK, due(13));
    await click(button("함께 조정"));
    await wait(20);
    expect(open()[0]).toHaveTextContent("마감일보다 늦은 '초안'이 있어요.");
  });

  it("go on to the steps by themselves when the project's date moves out of the way", async () => {
    await show(first);
    await choose(/^내일/);
    await elsewhere("nodes", ITEM, due(20));
    await wait(20);
    expect(open()).toHaveLength(1);
    expect(open()[0]).toHaveTextContent("마감일보다 늦은 '초안'이 있어요.");
    expect(server.requests).toHaveLength(0);
  });

  it("tell a failure of both dates as one", async () => {
    await show(first);
    await choose(/^내일/);
    await click(button("함께 조정"));
    await wait(20);
    await click(open()[0].querySelector<HTMLElement>('[data-variant="default"]')!);
    await wait(20);
    server.refusal.current = { status: "rejected", result: null, changes: {}, rejection: { code: "invalid_input" } } as never;
    await act(async () => server.requests[0].answer());
    await wait();
    expect(showToast).toHaveBeenCalledExactlyOnceWith(toastCopy.rolledBackDeadlineExtension);
  });

  it("end with 취소 of the first", async () => {
    await show(first);
    await choose(/^내일/);
    await click(button("취소"));
    await wait(20);
    expect(open()).toHaveLength(0);
    expect(server.requests).toHaveLength(0);
  });

  it("hold the yes for that project alone: moved into another one, the task asks anew and keeps the steps' answer", async () => {
    await show(first);
    server.rows.nodes.set(OTHER, { ...server.rows.nodes.get(SUB)!, id: OTHER, title: "여행", ...due(0) });
    await choose(/^내일/);
    await click(button("함께 조정"));
    await wait(20);
    await elsewhere("bits", TASK, { parent_id: OTHER });
    await click(open()[0].querySelector<HTMLElement>('[data-variant="default"]')!);
    await wait(20);
    expect(server.requests).toHaveLength(0);
    expect(open()).toHaveLength(1);
    expect(open()[0]).toHaveTextContent("상위 프로젝트 '여행'의 마감일도 함께 조정할까요?");
    await click(open()[0].querySelector<HTMLElement>('[data-variant="default"]')!);
    await wait(20);
    expect(open()).toHaveLength(0);
    expect(sent()).toMatchObject([{ p_extend_parent: true, p_pull: { chunks: [{ id: STEP }] } }]);
  });

  it("ask about the project after a refusal, and send the steps' answer again with it", async () => {
    await show();
    await choose(/^내일/);
    await click(button("함께 조정"));
    await wait();
    refuseByProject();
    await act(async () => server.requests[0].answer());
    server.refusal.current = null;
    await act(() => server.snapshot.refetch());
    await wait(20);
    expect(showToast).not.toHaveBeenCalled();
    expect(open()[0]).toHaveTextContent("상위 프로젝트 '이사'의 마감일도 함께 조정할까요?");
    await click(open()[0].querySelector<HTMLElement>('[data-variant="default"]')!);
    await wait(20);
    expect(open()).toHaveLength(0);
    expect(sent()[1]).toMatchObject({ p_extend_parent: true, p_pull: { chunks: [{ id: STEP }] } });
  });

  it("never lie on each other: a late refusal about the project while the steps are asked about is a toast", async () => {
    await show();
    await choose(/^일주일 뒤/);
    await click(button("'문구 쓰기'만 조정"));
    await wait();
    await choose(/^내일/);
    expect(open()).toHaveLength(1);
    refuseByProject();
    await act(async () => server.requests[0].answer());
    await wait(20);
    expect(open()).toHaveLength(1);
    expect(open()[0]).toHaveTextContent("마감일보다 늦은 '초안'이 있어요.");
    expect(showToast).toHaveBeenCalledOnce();
  });
});

describe("a yes about the project's deadline", () => {
  const YES = '[data-variant="default"]';
  const yes = () => click(open()[0].querySelector<HTMLElement>(YES)!);
  const both = { p_extend_parent: true, p_changes: { deadline: at(1) } };
  const alone = { task: { deadline: null, deadline_all_day: false }, project: due(0) };
  const nodeAt = (id: string, title: string, values: object) => server.rows.nodes.set(id, { ...server.rows.nodes.get(SUB)!, id, title, parent_id: null, level: 0, ...values });
  const deadlineOf = (id: string) => server.rows.nodes.get(id)!.deadline;
  /** The next read of the account waits. */
  function holdRead() {
    const now = server.fetchSnapshot.getMockImplementation()!;
    let read!: () => void;
    server.fetchSnapshot.mockImplementationOnce(() => new Promise((resolve) => (read = () => resolve(now()))));
    return () => act(async () => read());
  }
  /** The task without a step in the way, asked about its project for tomorrow. */
  async function askFirst(values: Parameters<typeof show>[0] = alone, step: object = { time: null }) {
    const view = await show(values);
    await elsewhere("chunks", STEP, step);
    await choose(/^내일/);
    expect(open()[0]).toHaveTextContent("상위 프로젝트 '이사'의 마감일도 함께 조정할까요?");
    return view;
  }
  const leave = async (view: { rerender: (ui: React.ReactElement) => void }) => {
    params.current = new URLSearchParams();
    view.rerender(<BitDetailPopup />);
    await wait();
  };
  const refusal = (code: string) => ({ status: "rejected", result: null, changes: {}, rejection: { code } }) as never;
  /** The task is busy in the next test too until it is answered. */
  const endPromotion = async () => {
    server.refusal.current = refusal("invalid_input");
    await act(async () => server.requests.at(-1)!.answer());
    await wait();
  };
  const extensionToast = () => expect(showToast).toHaveBeenCalledExactlyOnceWith(toastCopy.rolledBackDeadlineExtension);

  it("reads the account again and sends both dates in one call, naming no project", async () => {
    await askFirst();
    server.fetchSnapshot.mockClear();
    await yes();
    await wait(20);
    expect(server.fetchSnapshot).toHaveBeenCalledOnce();
    expect(sent()).toMatchObject([both]);
    for (const field of ["parent_id", "x", "y"]) expect(sent()[0].p_changes).not.toHaveProperty(field);
  });

  it("is not read for when the project's date stays", async () => {
    await show({ task: due(3) });
    server.fetchSnapshot.mockClear();
    await choose(/^내일/);
    await click(button("'문구 쓰기'만 조정"));
    await wait();
    expect(server.requests).toHaveLength(1);
    expect(server.fetchSnapshot).not.toHaveBeenCalled();
  });

  it("asks anew for the project that another device moved the task to, and moves that one alone", async () => {
    await askFirst();
    nodeAt(OTHER, "집안일", due(0));
    server.elsewhere("bits", TASK, { parent_id: OTHER });
    const names: string[] = [];
    const watch = new MutationObserver(() => open().forEach((it) => names.push(it.textContent ?? "")));
    watch.observe(document.body, { subtree: true, childList: true, characterData: true, attributes: true });
    await yes();
    await wait(20);
    watch.disconnect();
    expect(server.requests).toHaveLength(0);
    expect(open()).toHaveLength(1);
    expect(open()[0]).toHaveTextContent("상위 프로젝트 '집안일'의 마감일도 함께 조정할까요?");
    expect(names.slice(1).filter((name) => name.includes("상위 프로젝트 '이사'의 마감일도"))).toEqual([]);
    expect(showToast).not.toHaveBeenCalled();
    await yes();
    await wait(20);
    await act(async () => server.requests[0].answer());
    expect(sent()).toMatchObject([both]);
    expect([deadlineOf(ITEM), deadlineOf(OTHER)]).toEqual([at(0), at(1)]);
  });

  it("asks anew while the steps were asked about, and keeps their answer", async () => {
    await askFirst(alone, { time: at(11) });
    await yes();
    await wait(20);
    nodeAt(OTHER, "집안일", due(0));
    server.elsewhere("bits", TASK, { parent_id: OTHER });
    await yes();
    await wait(20);
    expect(server.requests).toHaveLength(0);
    expect(open()[0]).toHaveTextContent("상위 프로젝트 '집안일'의 마감일도 함께 조정할까요?");
    await yes();
    await wait(20);
    expect(open()).toHaveLength(0);
    expect(sent()).toMatchObject([{ ...both, p_pull: { chunks: [{ id: STEP }] } }]);
  });

  it("leaves a project alone that moved out of the way, and still moves the steps", async () => {
    await askFirst(alone, { time: at(11) });
    await yes();
    await wait(20);
    server.elsewhere("nodes", ITEM, due(20));
    await yes();
    await wait(20);
    expect(sent()).toMatchObject([{ p_changes: { deadline: at(1) }, p_pull: { chunks: [{ id: STEP }] } }]);
    expect(sent()[0].p_extend_parent).not.toBe(true);
  });

  it("goes on when another device only made the task later", async () => {
    await askFirst();
    server.elsewhere("bits", TASK, due(0));
    await yes();
    await wait(20);
    expect(sent()).toMatchObject([both]);
  });

  it.each([["Trash", { deleted_at: 5 }], ["Archive", { archived_at: 5 }]])("sends nothing for a task in %s, and says it once", async (_, values) => {
    await askFirst();
    server.elsewhere("bits", TASK, values);
    await yes();
    await wait(20);
    expect(server.requests).toHaveLength(0);
    extensionToast();
  });

  it("sends nothing for a task in Trash by the time the steps are answered", async () => {
    await askFirst(alone, { time: at(11) });
    await yes();
    await wait(20);
    server.elsewhere("bits", TASK, { deleted_at: 5 });
    await yes();
    await wait(20);
    expect(server.requests).toHaveLength(0);
    extensionToast();
  });

  it("sends nothing when the account cannot be read: the old date is back, and it is said once", async () => {
    await askFirst();
    const shown = dateButton().textContent;
    server.fetchSnapshot.mockRejectedValueOnce(new Error("network"));
    await yes();
    await wait(20);
    expect(server.requests).toHaveLength(0);
    extensionToast();
    expect(dateButton()?.textContent).not.toBe(shown);
  });

  it("says offline at once, without a read", async () => {
    await askFirst();
    server.fetchSnapshot.mockClear();
    offline.is = true;
    await yes();
    await wait(20);
    expect(server.fetchSnapshot).not.toHaveBeenCalled();
    expect(reportOfflineWrite).toHaveBeenCalledOnce();
    expect(showToast).not.toHaveBeenCalled();
    expect(server.requests).toHaveLength(0);
  });

  it("sends and tells nothing for an account that was left", async () => {
    await askFirst();
    server.fetchSnapshot.mockImplementationOnce(async () => {
      server.snapshot.reset();
      throw new Error("left");
    });
    await yes();
    await wait(20);
    expect(server.requests).toHaveLength(0);
    expect(showToast).not.toHaveBeenCalled();
  });

  it("names the project when an earlier move into it is unanswered, so that its refusal moves no other one", async () => {
    await show(alone);
    await elsewhere("chunks", STEP, { time: null });
    nodeAt(OTHER, "집안일", due(0));
    await act(() => server.snapshot.refetch());
    await act(async () => void server.store.updateBit(TASK, { parentId: OTHER, x: 3, y: 3 }, { report: false }).catch(() => {}));
    await wait();
    await choose(/^내일/);
    expect(open()[0]).toHaveTextContent("상위 프로젝트 '집안일'의 마감일도");
    await yes();
    await wait(20);
    server.refusal.current = refusal("cell_taken");
    await act(async () => server.requests[0].answer());
    server.refusal.current = null;
    await wait(20);
    expect(sent()[1]).toMatchObject({ ...both, p_changes: { parent_id: OTHER, x: 3, y: 3 } });
    await act(async () => server.requests[1].answer());
    expect(deadlineOf(ITEM)).toBe(at(0));
  });

  it("shows the date while it reads, also in the window opened again", async () => {
    const view = await askFirst();
    const shown = dateButton().textContent;
    const read = holdRead();
    await yes();
    await wait();
    expect(open()).toHaveLength(0);
    expect(dateButton().textContent).toBe(shown);
    await leave(view);
    params.current = new URLSearchParams({ bit: TASK });
    view.rerender(<BitDetailPopup />);
    await wait();
    expect(dateButton().textContent).toBe(shown);
    await read();
    await wait(20);
    expect(sent()).toMatchObject([both]);
  });

  it("is not written over a date that was sent meanwhile", async () => {
    await askFirst();
    const read = holdRead();
    await yes();
    await choose(/^오늘/);
    expect(sent()).toMatchObject([{ p_changes: { deadline: at(0) } }]);
    await read();
    await wait(20);
    expect(server.requests).toHaveLength(1);
    expect(showToast).not.toHaveBeenCalled();
  });

  it("is given up for a drop on the Calendar, and shows no more in the window opened again", async () => {
    const view = await askFirst({ task: due(0), project: due(0) });
    const shown = dateButton().textContent;
    const read = holdRead();
    await yes();
    await leave(view);
    takeNewDue(TASK, { deadline: at(5), deadlineAllDay: true });
    await read();
    await wait(20);
    params.current = new URLSearchParams({ bit: TASK });
    view.rerender(<BitDetailPopup />);
    await wait();
    expect(dateButton().textContent).not.toBe(shown);
    expect([server.requests.length, showToast.mock.calls.length]).toEqual([0, 0]);
  });

  it("shows no more, once it is answered, after a drop on the Calendar that came while it was on its way", async () => {
    const view = await askFirst({ task: due(0), project: due(0) });
    const shown = dateButton().textContent;
    const read = holdRead();
    await yes();
    await leave(view);
    await read();
    await wait(20);
    expect(server.requests).toHaveLength(1);
    takeNewDue(TASK, { deadline: at(5), deadlineAllDay: true });
    await act(async () => server.requests[0].answer());
    await elsewhere("bits", TASK, { deadline: at(5) });
    params.current = new URLSearchParams({ bit: TASK });
    view.rerender(<BitDetailPopup />);
    await wait();
    expect(dateButton().textContent).not.toBe(shown);
  });

  it.each(["the account is read", "the save is on its way"])("shows a drop on the Calendar in the window opened again while %s", async (when) => {
    const view = await askFirst({ task: due(0), project: due(0) });
    const shown = dateButton().textContent;
    const read = holdRead();
    await yes();
    await leave(view);
    if (when !== "the account is read") await read();
    await wait(20);
    takeNewDue(TASK, { deadline: at(5), deadlineAllDay: true });
    await act(async () => void server.store.updateBit(TASK, { deadline: at(5), deadlineAllDay: true }, { extendParent: true }));
    params.current = new URLSearchParams({ bit: TASK });
    view.rerender(<BitDetailPopup />);
    await wait();
    expect(dateButton().textContent === shown).toBe(false);
    await leave(view);
    if (when === "the account is read") await read();
    for (let turn = 0; turn < server.requests.length; turn += 1) {
      await act(async () => server.requests[turn].answer());
      await wait(20);
    }
  });

  it("ends what a drop on the Calendar still shows", async () => {
    await show({ task: due(0), project: due(3) });
    showTask(TASK, { deadline: at(2), deadlineAllDay: true });
    await choose(/^내일/);
    expect(getShownTasks().size).toBe(0);
  });

  it("is taken back by the stored date", async () => {
    await askFirst({ task: due(0), project: due(0) });
    const read = holdRead();
    await yes();
    await choose(/^오늘/);
    await read();
    await wait(20);
    expect(server.requests).toHaveLength(0);
    expect(showToast).not.toHaveBeenCalled();
  });

  it("stays when a newer date is asked about and given up", async () => {
    await askFirst();
    const read = holdRead();
    await yes();
    await choose(/^일주일 뒤/);
    expect(open()).toHaveLength(1);
    await click(button("취소"));
    await read();
    await wait(20);
    expect(sent()).toMatchObject([both]);
  });

  it("goes before a time that is saved as the window closes", async () => {
    const view = await askFirst();
    const read = holdRead();
    await yes();
    await typeHour("17");
    await leave(view);
    expect(server.requests).toHaveLength(0);
    await read();
    await wait(20);
    await act(async () => server.requests[0].answer());
    await wait(20);
    await act(async () => server.requests[1].answer());
    expect(sent()).toMatchObject([both, { p_changes: { deadline: at(1, 17) } }]);
    expect(server.rows.bits.get(TASK)!.deadline).toBe(at(1, 17));
  });

  it("takes that time with it when it is not sent", async () => {
    const view = await askFirst();
    server.fetchSnapshot.mockClear();
    const read = holdRead();
    await yes();
    await typeHour("17");
    server.elsewhere("bits", TASK, { deleted_at: 5 });
    await leave(view);
    await read();
    await wait(20);
    expect(server.requests).toHaveLength(0);
    extensionToast();
  });

  it("does not write over a date that was changed after the window closed", async () => {
    const view = await askFirst();
    const read = holdRead();
    await yes();
    await leave(view);
    server.elsewhere("bits", TASK, due(0));
    await read();
    await wait(20);
    expect(server.requests).toHaveLength(0);
    expect(showToast).not.toHaveBeenCalled();
  });

  describe("beside a step's date that moves the task too", () => {
    const later = { p_id: TASK, p_extend_parent: true, p_changes: { deadline: at(7) } };
    const last = () => sent().at(-1);
    /** Two steps without a date, in a task due today, in a project due in 3 days. */
    async function showSteps() {
      const view = await show({ task: due(0), project: due(3) });
      server.rows.chunks.set(OTHER, { ...server.rows.chunks.get(STEP)!, id: OTHER, title: "둘째", order: 1, time: null });
      await elsewhere("chunks", STEP, { order: 0, time: null });
      return view;
    }
    /** The step's date and time are given, and the task moves with it. */
    async function dateStep(id: string, choice: () => Promise<void>) {
      await click(document.querySelector(`[data-step-row="${id}"] [data-due="date"]`)!);
      await choice();
      await wait();
      expect(open()[0]).toHaveTextContent("날짜가");
      await yes();
      await wait(250);
    }
    const tomorrow = () => click(screen.getByRole("menuitemradio", { name: /^내일/ }));
    const inTwoDays = async () => {
      await click(screen.getByRole("menuitem", { name: "달력에서 고르기…" }));
      const day = format(at(2), "yyyy-MM-dd");
      const cell = () => document.querySelector(`[data-day="${day}"]:not([data-outside]) button`);
      if (cell() === null) await click([...document.querySelectorAll('[data-slot="calendar-nav"]')].at(-1)!);
      await click(cell()!);
    };
    async function agree() {
      await choose(/^일주일 뒤/);
      const read = holdRead();
      await yes();
      await wait(250);
      return read;
    }
    const answer = (index: number) => act(async () => server.requests[index].answer());

    it("is still written once the window has closed", async () => {
      const view = await showSteps();
      const read = await agree();
      await dateStep(STEP, tomorrow);
      await leave(view);
      await answer(0);
      expect(server.rows.bits.get(TASK)!.deadline).toBe(at(1));
      await read();
      await wait(20);
      expect(sent()).toHaveLength(2);
      expect(last()).toMatchObject(later);
    });

    it("is still written while a second step's is unanswered", async () => {
      const view = await showSteps();
      const read = await agree();
      await dateStep(STEP, tomorrow);
      await answer(0);
      await dateStep(OTHER, inTwoDays);
      await leave(view);
      await read();
      await wait(20);
      await answer(1);
      await wait(20);
      expect(last()).toMatchObject(later);
    });

    it("is not written over that same day once it was chosen anew: the step's was answered before the yes", async () => {
      const view = await showSteps();
      await dateStep(STEP, tomorrow);
      await answer(0);
      await elsewhere("bits", TASK, due(0));
      const read = await agree();
      await leave(view);
      const before = sent().length;
      server.elsewhere("bits", TASK, due(1));
      await read();
      await wait(20);
      expect(sent()).toHaveLength(before);
    });
  });

  it("goes on after the window closed, and asks nobody: a toast tells it", async () => {
    const view = await askFirst();
    const read = holdRead();
    await yes();
    await leave(view);
    nodeAt(OTHER, "집안일", due(0));
    server.elsewhere("bits", TASK, { parent_id: OTHER });
    await read();
    await wait(20);
    expect(server.requests).toHaveLength(0);
    expect(open()).toHaveLength(0);
    extensionToast();
  });

  it("goes on after the window closed when an own earlier save was refused meanwhile", async () => {
    const view = await show({ task: due(12), project: due(3) });
    await elsewhere("chunks", STEP, { time: null });
    await choose(/^내일/);
    await choose(/^일주일 뒤/);
    const read = holdRead();
    await yes();
    await leave(view);
    server.refusal.current = refusal("invalid_input");
    await act(async () => server.requests[0].answer());
    server.refusal.current = null;
    await read();
    await wait(20);
    expect(sent()[1]).toMatchObject({ p_extend_parent: true, p_changes: { deadline: at(7) } });
  });

  it("tells an older refusal once it was not sent itself", async () => {
    await show({ task: due(12), project: due(3) });
    await elsewhere("chunks", STEP, { time: null });
    await choose(/^내일/);
    await choose(/^일주일 뒤/);
    const read = holdRead();
    await yes();
    server.refusal.current = refusal("invalid_input");
    await act(async () => server.requests[0].answer());
    server.refusal.current = null;
    await wait();
    expect(showToast).not.toHaveBeenCalled();
    nodeAt(OTHER, "집안일", due(0));
    server.elsewhere("bits", TASK, { parent_id: OTHER });
    await read();
    await wait(20);
    expect(open()[0]).toHaveTextContent("상위 프로젝트 '집안일'의 마감일도");
    expect(showToast).toHaveBeenCalledExactlyOnceWith(toastCopy.rolledBackDeadline, "문구 쓰기");
  });

  it("does not ask over a step's question", async () => {
    await askFirst({ task: due(0), project: due(0) });
    const read = holdRead();
    await yes();
    nodeAt(OTHER, "집안일", due(0));
    server.elsewhere("bits", TASK, { parent_id: OTHER });
    // As the step list's own would stand there.
    const other = document.body.appendChild(document.createElement("div"));
    other.setAttribute("role", "alertdialog");
    other.dataset.state = "open";
    await read();
    await wait(20);
    expect(open()).toEqual([other]);
    other.remove();
    extensionToast();
  });

  it("given up, leaves the focus to a step's question that came while a time was typed", async () => {
    await show({ task: due(6), project: due(6, 3) });
    await elsewhere("chunks", STEP, { time: null });
    await click(document.querySelector(`[data-step-row="${STEP}"] [data-due="date"]`)!);
    await click(screen.getByRole("menuitemradio", { name: /^내일/ }));
    await wait(250);
    await typeHour("8");
    const task = server.elsewhere("bits", TASK, due(0));
    server.refusal.current = { status: "rejected", result: null, changes: { bits: { upserted: [task], deleted: [] } }, rejection: { code: "deadline_exceeds_parent", table: "bits" } } as never;
    await act(async () => server.requests[0].answer());
    await wait(100);
    const [step, project] = open().sort((one) => (one.textContent!.includes("초안") ? -1 : 1));
    expect(project).toHaveTextContent("상위 프로젝트 '이사'의 마감일도");
    await click([...project.querySelectorAll("button")].find((one) => one.textContent === "취소")!);
    await wait(250);
    expect(open()).toEqual([step]);
    expect(step).toContainElement(document.activeElement as HTMLElement);
  });

  it("goes before the task becomes a project", async () => {
    await askFirst();
    const read = holdRead();
    await yes();
    // The question took the keys for half a second.
    await wait(520);
    await act(async () => void fireEvent.keyDown(button("더 보기"), { key: "Enter" }));
    await wait(20);
    await click(screen.getByRole("menuitem", { name: /프로젝트로/ }));
    await wait(20);
    expect(server.requests).toHaveLength(0);
    await read();
    await wait(20);
    await act(async () => server.requests[0].answer());
    await wait(20);
    expect(server.requests.map(({ name }) => name)).toEqual(["update_bit", "promote_bit_to_node"]);
    await endPromotion();
  });

  it("does not ask about a task that is becoming a project", async () => {
    await askFirst();
    const read = holdRead();
    await yes();
    await wait(520);
    await act(async () => void fireEvent.keyDown(button("더 보기"), { key: "Enter" }));
    await wait(20);
    await click(screen.getByRole("menuitem", { name: /프로젝트로/ }));
    nodeAt(OTHER, "집안일", due(0));
    server.elsewhere("bits", TASK, { parent_id: OTHER });
    await read();
    await wait(20);
    expect(open()).toHaveLength(0);
    extensionToast();
    expect(server.requests.map(({ name }) => name)).toEqual(["promote_bit_to_node"]);
    await endPromotion();
  });

  it("leaves a step alone that another device has moved, as the read shows it", async () => {
    await askFirst(alone, { time: at(11) });
    await yes();
    await wait(20);
    server.elsewhere("chunks", STEP, { time: at(5) });
    await yes();
    await wait(20);
    expect(sent()).toMatchObject([both]);
    expect(sent()[0].p_pull).toBeUndefined();
  });

  it("shows the old date again when its call fails before it was shown", async () => {
    await askFirst();
    const shown = dateButton().textContent;
    vi.spyOn(server.store, "updateBit").mockRejectedValueOnce(new Error("not sent"));
    await yes();
    await wait(20);
    expect(dateButton().textContent).not.toBe(shown);
    extensionToast();
  });

  it("goes before a promotion from the card, once the window is closed", async () => {
    const view = await askFirst();
    const read = holdRead();
    await yes();
    await leave(view);
    void promoteBit({ id: TASK, title: "문구 쓰기" });
    await wait(20);
    expect(server.requests).toHaveLength(0);
    await read();
    await wait(20);
    await act(async () => server.requests[0].answer());
    await wait(20);
    expect(server.requests.map(({ name }) => name)).toEqual(["update_bit", "promote_bit_to_node"]);
    await endPromotion();
  });

  it("takes a waiting promotion with it when the account is left", async () => {
    await askFirst();
    let fail!: () => void;
    server.fetchSnapshot.mockImplementationOnce(() => new Promise((_, reject) => (fail = () => reject(new Error("left")))));
    await yes();
    const promoted = promoteBit({ id: TASK, title: "문구 쓰기" });
    await act(async () => {
      server.snapshot.reset();
      await server.snapshot.load();
      fail();
    });
    await wait(20);
    expect(await promoted).toBe(false);
    expect(server.requests).toHaveLength(0);
    expect(showToast).not.toHaveBeenCalled();
  });

  it("shows for each task that waits", async () => {
    const view = await askFirst();
    const shown = dateButton().textContent;
    server.rows.bits.set(OTHER, { ...server.rows.bits.get(TASK)!, id: OTHER, title: "사진 고르기" });
    await act(() => server.snapshot.refetch());
    await wait();
    const read = holdRead();
    await yes();
    params.current = new URLSearchParams({ bit: OTHER });
    view.rerender(<BitDetailPopup />);
    await wait();
    await choose(/^내일/);
    await yes();
    params.current = new URLSearchParams({ bit: TASK });
    view.rerender(<BitDetailPopup />);
    await wait();
    expect(dateButton().textContent).toBe(shown);
    await read();
    await wait(20);
    // Both move the same project: one after the other.
    await act(async () => server.requests[0].answer());
    await wait(20);
    expect(sent().map(({ p_id }) => p_id).sort()).toEqual([TASK, OTHER].sort());
  });

  it("is left alone by a Trash that offline stops", async () => {
    await askFirst();
    const read = holdRead();
    await yes();
    await wait(520);
    await act(async () => void fireEvent.keyDown(button("더 보기"), { key: "Enter" }));
    await wait(20);
    offline.is = true;
    vi.spyOn(server.store, "softDeleteBit").mockRejectedValueOnce(markReported(new Error("offline")));
    await click(screen.getByRole("menuitem", { name: /휴지통/ }));
    offline.is = false;
    await read();
    await wait(20);
    expect(sent()).toMatchObject([both]);
  });

  it("ends with Trash from this window", async () => {
    await askFirst();
    const read = holdRead();
    await yes();
    // The question took the keys for half a second.
    await wait(520);
    await act(async () => void fireEvent.keyDown(button("더 보기"), { key: "Enter" }));
    await wait(20);
    await click(screen.getByRole("menuitem", { name: /휴지통/ }));
    await read();
    await wait(20);
    expect(server.requests.map(({ name }) => name)).toEqual(["soft_delete_bit"]);
    expect(showToast).not.toHaveBeenCalledWith(toastCopy.rolledBackDeadlineExtension);
  });
});
