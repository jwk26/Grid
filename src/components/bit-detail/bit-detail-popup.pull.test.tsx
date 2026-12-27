import "@testing-library/jest-dom/vitest";
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { addDays, startOfToday } from "date-fns";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { toastCopy } from "@/lib/copy/feedback";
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
const { BitDetailPopup } = await import("./bit-detail-popup");

const at = (days: number, hour?: number) => addDays(startOfToday(), days).setHours(hour ?? 0);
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
/** The open one: another may still fade out. */
const open = () => [...document.querySelectorAll<HTMLElement>('[role="alertdialog"][data-state="open"]')];
const sent = () => server.requests.map(({ args }) => args);
/** The project's date was moved to today in another tab: the server refuses, with the project's row as it is. */
const refuseByProject = () => {
  const project = server.elsewhere("nodes", ITEM, due(0));
  server.refusal.current = { status: "rejected", result: null, changes: { nodes: { upserted: [project], deleted: [] } }, rejection: { code: "deadline_exceeds_parent", table: "nodes" } } as never;
};

beforeEach(() => vi.stubGlobal("ResizeObserver", class { observe() {} unobserve() {} disconnect() {} }));
afterEach(async () => {
  cleanup();
  await new Promise((done) => setTimeout(done, 510));
  vi.clearAllMocks();
  vi.unstubAllGlobals();
});

describe("the task window's later steps", () => {
  it("are asked about, and move with the task in one request, with the focus back on the date", async () => {
    await show();
    await choose(/^내일/);
    expect(server.requests).toHaveLength(0);
    expect(open()).toHaveLength(1);
    expect(open()[0]).toHaveTextContent("문구 쓰기 마감일이");
    expect(open()[0]).toHaveTextContent("마감일보다 늦은 초안이 있어요.");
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
    await click(button("문구 쓰기만 조정"));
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

  const typeHour = async (hour: string) => {
    await click(document.querySelectorAll('[data-slot="task-meta"] [data-slot="deadline-pill"]')[1]);
    await act(async () => void fireEvent.change(screen.getByLabelText("시"), { target: { value: hour } }));
  };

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
    expect(open()[0]).toHaveTextContent("이사의 마감일도 함께 조정할까요?");
    await click(button("함께 조정"));
    await wait(20);
    expect(server.requests).toHaveLength(0);
    expect(open()).toHaveLength(1);
    expect(open()[0]).toHaveTextContent("마감일보다 늦은 초안이 있어요.");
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
    expect(open()[0]).toHaveTextContent("이사의 마감일도");
    // Another tab moves the task, its step and so the way of the change: 7 days is earlier now.
    server.elsewhere("chunks", STEP, { time: at(12) });
    await elsewhere("bits", TASK, due(13));
    await click(button("함께 조정"));
    await wait(20);
    expect(open()[0]).toHaveTextContent("마감일보다 늦은 초안이 있어요.");
  });

  it("go on to the steps by themselves when the project's date moves out of the way", async () => {
    await show(first);
    await choose(/^내일/);
    await elsewhere("nodes", ITEM, due(20));
    await wait(20);
    expect(open()).toHaveLength(1);
    expect(open()[0]).toHaveTextContent("마감일보다 늦은 초안이 있어요.");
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
    expect(open()[0]).toHaveTextContent("여행의 마감일도 함께 조정할까요?");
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
    expect(open()[0]).toHaveTextContent("이사의 마감일도 함께 조정할까요?");
    await click(open()[0].querySelector<HTMLElement>('[data-variant="default"]')!);
    await wait(20);
    expect(open()).toHaveLength(0);
    expect(sent()[1]).toMatchObject({ p_extend_parent: true, p_pull: { chunks: [{ id: STEP }] } });
  });

  it("never lie on each other: a late refusal about the project while the steps are asked about is a toast", async () => {
    await show();
    await choose(/^일주일 뒤/);
    await click(button("문구 쓰기만 조정"));
    await wait();
    await choose(/^내일/);
    expect(open()).toHaveLength(1);
    refuseByProject();
    await act(async () => server.requests[0].answer());
    await wait(20);
    expect(open()).toHaveLength(1);
    expect(open()[0]).toHaveTextContent("마감일보다 늦은 초안이 있어요.");
    expect(showToast).toHaveBeenCalledOnce();
  });
});
