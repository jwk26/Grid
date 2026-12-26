import "@testing-library/jest-dom/vitest";
import { act, cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { StrictMode } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { CreateOutcome, CreateRequest } from "@/hooks/use-create-item";
import { leaveOpenWindow } from "@/lib/open-window";
import { resetAppForUserChange, takeHomeReturn } from "@/lib/auth/user-change";
import { baseEntities } from "@/lib/db/boundary-cases";
import { PROJECT_COLORS } from "@/lib/constants/color-palette";
import { WriteOfflineError, WriteOutcomeUnknownError, WriteRejectedError } from "@/lib/db/write-errors";
import { useQuickCaptureStore, type CreateDialogRequest } from "@/stores/quick-capture-store";
import { onRedraw, redraw, useRedraw } from "@/hooks/redraw-test-utils";
import { useLocaleStore } from "@/stores/locale-store";
import type { Node } from "@/types";
import { CreateDialogs } from "./create-dialogs";

// The one host of the create window with the real window, in Korean, the device's language here; the pages that ask are tested beside them.

const page = vi.hoisted(() => ({ path: "/", search: "" }));
/** The account: every Node by its id, `null` for one that is still being read. */
const world = vi.hoisted(() => ({ nodes: {} as Record<string, unknown> }));
const createItem = vi.hoisted(() => vi.fn());
const refusal = vi.hoisted(() => ({ reportLateCreateRefusal: vi.fn(), showCreateFailed: vi.fn() }));
vi.mock("next/navigation", () => ({ usePathname: () => (useRedraw(), page.path), useSearchParams: () => (useRedraw(), new URLSearchParams(page.search)) }));
vi.mock("@/hooks/use-node", async (original) => ({
  ...(await original<object>()),
  useRoutedNode: (id: string) => {
    useRedraw();
    const node = world.nodes[id];
    return node === undefined ? { status: "missing", node: null } : node === null ? { status: "pending", node: null } : { status: "found", node };
  },
}));
vi.mock("@/lib/db/datastore", () => ({
  liveRead: (read: (store: object) => Promise<unknown>) => ({
    subscribe: ({ next }: { next: (value: unknown) => void }) => {
      const isLive = (node: unknown) => node != null && (node as Node).deletedAt === null && (node as Node).archivedAt === null;
      const run = () => void read({ getAllActiveNodes: async () => Object.values(world.nodes).filter(isLive), getAllActiveBits: async () => [] }).then(next);
      run();
      return { unsubscribe: onRedraw(run) };
    },
  }),
}));
const grid = vi.hoisted(() => ({ full: "" as string | null, color: "hsl(16, 65%, 65%)" as string | null }));
vi.mock("@/hooks/use-grid-full", () => ({ useIsGridFull: (id: string | null | undefined) => (useRedraw(), id === grid.full) }));
vi.mock("@/hooks/use-first-color", () => ({ useFirstColor: () => grid.color }));
vi.mock("@/hooks/use-create-item", () => ({ useCreateItem: () => createItem }));
vi.mock("@/hooks/use-edit-item", () => ({ useEditItem: () => ({}) }));
vi.mock("@/lib/feedback/create-refusal", async (original) => ({ ...(await original<object>()), ...refusal }));

const work: Node = { ...baseEntities.node, id: "work", title: "Work", level: 1, deadline: null };
const trip: Node = { ...work, id: "trip", title: "여행", level: 0, x: 3 };
const ui = <StrictMode><CreateDialogs /></StrictMode>;
let view: ReturnType<typeof render>;
const ask = (request: CreateDialogRequest, opener: Element | null = null) => act(() => useQuickCaptureStore.getState().openCreateDialog(request, opener));
const again = redraw;
const dialog = () => screen.queryByRole("dialog");
const title = () => screen.getByLabelText<HTMLTextAreaElement>("제목");
const button = (name: string) => screen.getByRole("button", { name });
const type = (value: string) => fireEvent.change(title(), { target: { value } });
const enter = (init: object = {}) => settle(() => void fireEvent.keyDown(title(), { key: "Enter", ...init }));
const settle = (run: () => void) =>
  act(async () => {
    run();
    for (let tick = 0; tick < 10; tick += 1) await Promise.resolve();
  });
const requests = () => createItem.mock.calls.map(([request]) => request as CreateRequest);
const HOME = { id: null, level: 0 };
const inWork = { id: "work", level: 2 };
const home: CreateDialogRequest = { kind: "node", grid: HOME };
const task: CreateDialogRequest = { kind: "bit", grid: inWork, parentId: "work" };

beforeEach(() => {
  vi.stubGlobal("ResizeObserver", class { observe() {} disconnect() {} });
  Object.assign(page, { path: "/trash", search: "" });
  world.nodes = { work, trip };
  Object.assign(grid, { full: "" as string | null, color: "hsl(16, 65%, 65%)" });
  useLocaleStore.setState({ language: "ko" });
  createItem.mockResolvedValue({ outcome: "created", id: "x", cell: { x: 0, y: 0 } } satisfies CreateOutcome);
  view = render(ui);
});
afterEach(() => {
  cleanup();
  vi.clearAllMocks();
  useQuickCaptureStore.setState({ activeOverlay: null, createDialog: null });
});

describe("asked for by the launcher", () => {
  const closeWith = async (opener: Element | null) => {
    ask(home, opener);
    fireEvent.keyDown(title(), { key: "Escape" });
    await waitFor(() => expect(dialog()).toBeNull());
  };

  it("gives the focus to what had it before the launcher, or to the task window under it", async () => {
    const card = document.createElement("button");
    const task = document.createElement("div");
    task.tabIndex = -1;
    task.setAttribute("data-app-role", "task-window");
    document.body.append(card);
    await closeWith(card);
    await waitFor(() => expect(card).toHaveFocus());
    card.remove();
    document.body.append(task);
    await closeWith(null);
    await waitFor(() => expect(task).toHaveFocus());
    task.remove();
  });
});

describe("what a request fills in", () => {
  it("opens over a page with no windows of its own, with the title, and creates once", async () => {
    ask({ ...home, title: "여행" });
    expect(title()).toHaveValue("여행");
    await enter();
    expect(requests()).toMatchObject([{ kind: "node", title: "여행", parentId: null, icon: "Cells" }]);
    expect(dialog()).toBeNull();
    expect(useQuickCaptureStore.getState().createDialog).toBeNull();
  });

  it("gives a task its parent's line and a deadline, and makes it there", async () => {
    ask({ ...task, title: "우유" });
    expect(screen.getByText("상위 프로젝트")).toBeInTheDocument();
    expect(screen.getByText("Work")).toBeInTheDocument();
    expect(screen.getByRole("group", { name: "마감일" })).toBeInTheDocument();
    await enter();
    expect(requests()).toMatchObject([{ kind: "bit", title: "우유", parentId: "work", priority: null }]);
  });

  it("starts empty for a second request like the first", () => {
    ask(home);
    type("typed");
    ask(home);
    expect(title()).toHaveValue("");
  });
});

describe("the two kinds", () => {
  const side = (name: string) => screen.getByRole("radio", { name });

  it("keep the title, and each its own fields, while the window is open", async () => {
    ask({ ...task, title: "우유" });
    fireEvent.click(side("높음"));
    fireEvent.click(side("프로젝트"));
    expect(title()).toHaveValue("우유");
    expect(screen.queryByText("중요도")).toBeNull();
    fireEvent.click(side("색 4"));
    fireEvent.click(side("할 일"));
    expect(side("높음")).toBeChecked();
    fireEvent.click(side("프로젝트"));
    expect(side("색 4")).toBeChecked();
    await enter();
    expect(requests()).toHaveLength(1);
    expect(requests()[0]).toMatchObject({ kind: "node", parentId: "work", color: PROJECT_COLORS[3] });
    expect(requests()[0]).not.toHaveProperty("priority");
  });

  it("switch into the Grid the window was opened on, not into the task's parent, and a date stays, on Home too", async () => {
    ask({ kind: "bit", grid: HOME, parentId: "work", title: "우유" });
    fireEvent.click(button("날짜"));
    fireEvent.click(screen.getByRole("menuitemradio", { name: /^오늘/ }));
    fireEvent.click(side("프로젝트"));
    expect(screen.getByRole("group", { name: "마감일" })).toBeInTheDocument();
    expect(button("마감 지우기")).toBeInTheDocument();
    await enter();
    expect(requests()).toMatchObject([{ kind: "node", parentId: null, deadline: expect.any(Number), deadlineAllDay: true }]);
  });

  it("give each priority its colour's name, and 없음 none", () => {
    ask({ kind: "bit", grid: HOME, parentId: "work", title: "우유" });
    expect(["높음", "보통", "낮음", "없음"].map((name) => side(name).getAttribute("data-priority"))).toEqual(["high", "mid", "low", null]);
  });

  it("offer a project on Home a deadline that can stay empty", async () => {
    ask({ kind: "node", grid: HOME, title: "캠핑" });
    expect(screen.getByRole("group", { name: "마감일" })).toBeInTheDocument();
    expect(button("날짜")).toBeInTheDocument();
    await enter();
    expect(requests()).toMatchObject([{ kind: "node", parentId: null, deadline: null, deadlineAllDay: false }]);
  });

  it("dim the project side at the deepest level with its reason, and the arrows pass over it", () => {
    world.nodes.work = { ...work, level: 2 };
    ask({ kind: "bit", grid: { id: "work", level: 3 }, parentId: "work" });
    expect(side("프로젝트")).toHaveAttribute("aria-disabled", "true");
    expect(screen.getByRole("radiogroup", { name: "종류" })).toHaveAccessibleDescription("이미 가장 깊은 층이에요");
    fireEvent.click(side("프로젝트"));
    fireEvent.keyDown(side("할 일"), { key: "ArrowLeft" });
    expect(side("할 일")).toBeChecked();
  });

  it("switch by an arrow, which takes the focus along", () => {
    ask(task);
    side("할 일").focus();
    fireEvent.keyDown(side("할 일"), { key: "ArrowLeft" });
    expect(side("프로젝트")).toBeChecked();
    expect(side("프로젝트")).toHaveFocus();
    expect([side("프로젝트").tabIndex, side("할 일").tabIndex]).toEqual([0, -1]);
  });

  it("say where a project goes whenever that is not the Grid behind", () => {
    ask(home);
    expect(screen.getByText("홈")).toBeInTheDocument();
    page.path = "/";
    act(() => useQuickCaptureStore.getState().closeCreateDialog());
    again();
    ask(home);
    expect(screen.queryByText("홈")).toBeNull();
  });
});

describe("what 만들기 does", () => {
  const make = () => button("할 일 만들기");

  it("is dimmed without a title, holds the focus, and does nothing by key or by press", async () => {
    ask(task);
    make().focus();
    expect(make()).toHaveFocus();
    expect(make()).toHaveAttribute("aria-disabled", "true");
    expect(make()).not.toBeDisabled();
    await settle(() => fireEvent.click(make()));
    await enter();
    expect(createItem).not.toHaveBeenCalled();
  });

  it("is dimmed over the limit, which cuts nothing and says how much", () => {
    ask(task);
    type("가".repeat(208));
    expect(title().value).toHaveLength(208);
    expect(screen.getByText("제목은 200자까지 쓸 수 있어요")).toBeInTheDocument();
    expect(make()).toHaveAttribute("aria-disabled", "true");
  });

  it("is dimmed with a line when the Grid is full, but not for its own item on the way", async () => {
    let answer = (() => {}) as (outcome: CreateOutcome) => void;
    createItem.mockReturnValue(new Promise<CreateOutcome>((resolve) => (answer = resolve)));
    ask({ ...task, title: "우유" });
    await enter();
    grid.full = "work";
    again();
    expect(screen.queryByText(/빈 칸이 없어요/)).toBeNull();
    await settle(() => answer({ outcome: "refused", place: "Work", error: new Error("x") }));
    act(() => type("우유 둘"));
    expect(screen.getByRole("alert")).toHaveTextContent("빈 칸이 없어요. 다른 프로젝트를 골라 주세요.");
    expect(make()).toHaveAttribute("aria-disabled", "true");
  });

  it("sends once from ⌘Enter in any field, and changes nothing while it saves", async () => {
    createItem.mockReturnValue(new Promise(() => {}));
    ask({ ...task, title: "우유" });
    const high = screen.getByRole("radio", { name: "높음" });
    await settle(() => fireEvent.keyDown(high, { key: "Enter", metaKey: true }));
    await settle(() => fireEvent.click(make()));
    expect(createItem).toHaveBeenCalledTimes(1);
    expect(title()).toHaveAttribute("readonly");
    fireEvent.click(high);
    expect(high).not.toBeChecked();
    expect(make()).toHaveAttribute("aria-busy", "true");
  });

  it("is not sent by a held Enter, nor by one that ends a syllable", async () => {
    ask({ ...task, title: "우유" });
    await enter({ repeat: true });
    await enter({ isComposing: true, keyCode: 229 });
    expect(createItem).not.toHaveBeenCalled();
  });

  it("takes a pasted line break as a space", async () => {
    ask(task);
    type("하나\n둘 ");
    await enter();
    expect(requests()).toMatchObject([{ title: "하나 둘" }]);
  });
});

describe("closing without creating", () => {
  it.each([
    ["another page is shown", () => (page.path = "/")],
    ["a task window under it goes", () => (page.search = "")],
  ])("closes when %s, and stays closed on the way back", (_label, change) => {
    page.search = "bit=b";
    again();
    ask(home);
    expect(dialog()).not.toBeNull();
    const before = { ...page };
    change();
    again();
    expect(dialog()).toBeNull();
    Object.assign(page, before);
    again();
    expect(dialog()).toBeNull();
    expect(createItem).not.toHaveBeenCalled();
  });

  it.each([
    ["is missing", undefined],
    ["is in Trash", { ...work, deletedAt: 1 }],
    ["is archived", { ...work, archivedAt: 1 }],
  ])("closes when the Node it would create in %s", (_label, state) => {
    ask({ kind: "node", grid: inWork });
    expect(dialog()).not.toBeNull();
    world.nodes.work = state;
    again();
    expect(dialog()).toBeNull();
  });

  it("stays open while that Node is still being read", () => {
    world.nodes.work = null;
    ask({ kind: "node", grid: inWork });
    expect(dialog()).not.toBeNull();
  });

  it("does not come back when the app was replaced meanwhile, nor for another user", () => {
    ask({ ...home, title: "old account" });
    view.unmount();
    view = render(ui);
    expect(dialog()).toBeNull();
    ask({ ...home, title: "old account" });
    act(() => {
      useQuickCaptureStore.getState().setActiveOverlay("scratch");
      resetAppForUserChange();
    });
    takeHomeReturn();
    expect(dialog()).toBeNull();
    expect(useQuickCaptureStore.getState().activeOverlay).toBeNull();
  });
});

describe("a refusal", () => {
  const refuse = (outcome: CreateOutcome) => createItem.mockResolvedValue(outcome);
  const rejected = (code: string, table?: string) =>
    ({ outcome: "refused", place: "Work", error: new WriteRejectedError("x", { code, table, limit: 5 } as never) }) as CreateOutcome;
  const unsettled = (kept: boolean | null) => {
    return { outcome: "refused", place: "Work", error: new WriteOutcomeUnknownError(kept) } as CreateOutcome;
  };
  const send = async (request: CreateDialogRequest = { ...task, title: "우유" }) => {
    ask(request);
    await enter();
  };
  const NOT_CREATED = "만들지 못했어요. 다시 시도해 주세요.";
  const UNSETTLED = "'우유'가 저장됐는지 확인하지 못했어요.";

  it.each<[string, CreateOutcome, string]>([
    ["a Node that is gone", { outcome: "no-target" }, "이 프로젝트에는 만들 수 없어요. 다른 프로젝트를 골라 주세요."],
    ["a target that cannot hold it", rejected("parent_inactive"), "이 프로젝트에는 만들 수 없어요. 다른 프로젝트를 골라 주세요."],
    ["the task limit", rejected("account_limit", "bits"), "할 일이 가득 찼어요. 안 쓰는 것을 지우고 휴지통을 비워 주세요."],
    ["a taken cell", rejected("cell_taken"), NOT_CREATED],
    ["an outcome that was rolled back", unsettled(false), NOT_CREATED],
  ])("of %s shows its line and keeps the title", async (_label, outcome, line) => {
    refuse(outcome);
    await send();
    expect(screen.getByRole("alert")).toHaveTextContent(line);
    expect(title()).toHaveValue("우유");
    expect(refusal.reportLateCreateRefusal).not.toHaveBeenCalled();
  });

  it("of the project limit has its own words, and goes with the next change", async () => {
    refuse(rejected("account_limit", "nodes"));
    await send({ kind: "node", grid: inWork, title: "여행" });
    expect(screen.getByRole("alert")).toHaveTextContent("프로젝트가 가득 찼어요.");
    fireEvent.click(screen.getByRole("radio", { name: "할 일" }));
    expect(screen.queryByRole("alert")).toBeNull();
  });

  it("that did not settle never says again, not even when its own first item holds the cell", async () => {
    refuse(unsettled(null));
    await send();
    expect(screen.getByRole("alert")).toHaveTextContent(UNSETTLED);
    refuse(rejected("cell_taken"));
    await enter();
    expect(createItem).toHaveBeenCalledTimes(2);
    expect(screen.getByRole("alert")).toHaveTextContent(UNSETTLED);
    type("둘째");
    await enter();
    expect(screen.getByRole("alert")).toHaveTextContent(NOT_CREATED);
    refuse(rejected("cell_taken"));
    await send();
    expect(screen.getByRole("alert")).toHaveTextContent(NOT_CREATED);
  });

  it("offline keeps the window with no line, and it can be sent again", async () => {
    refuse({ outcome: "refused", place: "Work", error: new WriteOfflineError() });
    await send();
    expect(screen.queryByRole("alert")).toBeNull();
    await enter();
    expect(createItem).toHaveBeenCalledTimes(2);
  });

  it("leaves the focus on the button that sent it", async () => {
    refuse(rejected("cell_taken"));
    ask({ ...task, title: "우유" });
    const make = button("할 일 만들기");
    make.focus();
    await settle(() => fireEvent.click(make));
    expect(make).toHaveFocus();
  });

  it("does not follow into the next window", async () => {
    refuse({ outcome: "no-target" });
    await send();
    ask(home);
    expect(screen.queryByRole("alert")).toBeNull();
  });

  it.each<[string, CreateOutcome, keyof typeof refusal]>([
    ["refused", { outcome: "refused", place: null, error: new Error("x") }, "reportLateCreateRefusal"],
    ["full", { outcome: "full", place: null }, "showCreateFailed"],
  ])("that comes after it was closed is told in a toast (%s)", async (_label, outcome, told) => {
    let answer = (() => {}) as (outcome: CreateOutcome) => void;
    createItem.mockReturnValue(new Promise<CreateOutcome>((resolve) => (answer = resolve)));
    await send({ ...home, title: "여행" });
    // What was typed has been sent, so nothing is asked.
    await settle(() => void fireEvent.keyDown(title(), { key: "Escape" }));
    expect(dialog()).toBeNull();
    await settle(() => answer(outcome));
    expect(refusal[told]).toHaveBeenCalledOnce();
  });
});

describe("the ways out", () => {
  const question = () => screen.queryByRole("alertdialog");
  const answer = (name: string) => settle(() => void fireEvent.click(within(question()!).getByRole("button", { name })));
  const ways: [string, () => void][] = [
    ["Esc", () => fireEvent.keyDown(title(), { key: "Escape" })],
    ["×", () => fireEvent.click(button("닫기"))],
    ["취소", () => fireEvent.click(button("취소"))],
    ["a press outside", () => fireEvent.click(document.querySelector('[data-slot="item-veil"]')!)],
  ];

  it.each(ways)("%s asks with a title, and 취소 returns to it", async (_label, leave) => {
    ask({ ...task, title: "우유" });
    await settle(leave);
    expect(question()).toHaveAccessibleName("이 할 일을 버릴까요?");
    expect(question()).toHaveTextContent("적은 내용은 사라져요");
    await answer("취소");
    expect(question()).toBeNull();
    expect(title()).toHaveValue("우유");
    expect(title()).toHaveFocus();
    await settle(leave);
    await answer("지우기");
    expect(document.querySelector('[data-slot="item-window"]')).toBeNull();
    expect(createItem).not.toHaveBeenCalled();
  });

  it.each(ways)("%s closes at once without one, whatever else was chosen", async (_label, leave) => {
    ask({ ...task, title: "  " });
    fireEvent.click(screen.getByRole("radio", { name: "높음" }));
    await settle(leave);
    expect(dialog()).toBeNull();
    expect(question()).toBeNull();
  });

  it.each(["닫기", "취소"])("a double click on %s reaches nothing behind", async (name) => {
    ask(task);
    const press = vi.fn();
    document.addEventListener("pointerdown", press);
    await settle(() => void fireEvent.click(button(name), { detail: 1, clientX: 5, clientY: 5 }));
    fireEvent.pointerDown(document.body, { button: 0, clientX: 5, clientY: 5 });
    expect(press).not.toHaveBeenCalled();
    fireEvent.click(document.body, { detail: 2 });
    document.removeEventListener("pointerdown", press);
  });

  it("names a project by its own words", async () => {
    ask({ ...home, title: "여행" });
    await settle(ways[0][1]);
    expect(question()).toHaveAccessibleName("이 프로젝트를 버릴까요?");
  });

  it("a toast's 열기 asks the same, and goes or stays", async () => {
    const opener = document.body.appendChild(document.createElement("button"));
    ask({ ...task, title: "우유" }, opener);
    let left: unknown = "waits";
    const go = () => settle(() => void leaveOpenWindow().then((answer) => (left = answer)));
    await go();
    expect(left).toBe("waits");
    await answer("취소");
    expect(left).toBeNull();
    left = "waits";
    await go();
    await answer("지우기");
    expect(left).toBeInstanceOf(Function);
    // The focus waits for what the toast opens.
    expect(opener).not.toHaveFocus();
    act(() => useQuickCaptureStore.getState().closeCreateDialog());
    expect(await leaveOpenWindow()).toBeInstanceOf(Function);
    opener.remove();
  });
});

describe("the page changes under it", () => {
  const go = (path: string, search = "") => {
    Object.assign(page, { path, search });
    return settle(again);
  };
  const window_ = () => document.querySelector('[data-slot="item-window"]');
  const project = () => fireEvent.click(screen.getByRole("radio", { name: "프로젝트" }));

  it("stays with a title, twice and forward again, and its task goes where it was going, the menu's cell included", async () => {
    await go("/grid/work", "bit=b");
    ask({ ...task, title: "우유", cell: { x: 4, y: 3 } });
    await go("/grid/work");
    await go("/");
    await go("/calendar/weekly");
    await go("/grid/inbox");
    await go("/grid/work");
    await go("/trash");
    expect(title()).toHaveValue("우유");
    expect(title()).toHaveFocus();
    await enter();
    expect(requests()).toMatchObject([{ kind: "bit", parentId: "work", cell: { x: 4, y: 3 } }]);
    expect(window_()).toBeNull();
  });

  it("closes without a title, whatever else was chosen", async () => {
    ask(task);
    fireEvent.click(screen.getByRole("radio", { name: "높음" }));
    await go("/");
    expect(window_()).toBeNull();
  });

  it("stays with its list, a small window or a question open", async () => {
    ask({ kind: "bit", grid: HOME, parentId: null, title: "우유" });
    await go("/");
    expect(screen.getByRole("combobox")).toBeInTheDocument();
    await settle(() => void fireEvent.keyDown(title(), { key: "Escape" }));
    await go("/calendar/weekly");
    expect(screen.getByRole("alertdialog")).toBeInTheDocument();
  });

  it("says where a project goes, and a switch goes into the Grid it was opened on, not the task's parent", async () => {
    await go("/grid/work");
    ask({ ...task, title: "우유" });
    project();
    expect(screen.queryByText("상위 프로젝트")).toBeNull();
    await go("/");
    expect(screen.getByText("Work")).toBeInTheDocument();
    await enter();
    expect(requests()).toMatchObject([{ kind: "node", parentId: "work" }]);
    await go("/");
    ask({ kind: "bit", grid: HOME, parentId: "trip", title: "우유" });
    await go("/trash");
    project();
    expect(screen.getByText("홈")).toBeInTheDocument();
    await enter();
    expect(requests().at(-1)).toMatchObject({ kind: "node", parentId: null });
  });

  it("stays over a Grid in Trash, and closes when its own Grid goes there, wherever it is", async () => {
    await go("/grid/work");
    ask({ ...task, title: "우유" });
    world.nodes.trip = { ...trip, deletedAt: 1 };
    await go("/grid/trip");
    expect(title()).toHaveValue("우유");
    world.nodes.work = { ...work, deletedAt: 1 };
    await settle(again);
    expect(window_()).toBeNull();
  });

  it("stays while its save runs, and a refusal that comes then is told in it", async () => {
    let answer = (() => {}) as (outcome: CreateOutcome) => void;
    createItem.mockReturnValue(new Promise<CreateOutcome>((resolve) => (answer = resolve)));
    ask({ ...task, title: "우유" });
    await enter();
    await go("/");
    expect(button("할 일 만들기")).toHaveAttribute("aria-busy", "true");
    await settle(() => answer({ outcome: "refused", place: "Work", error: new WriteRejectedError("x", { code: "cell_taken" }) }));
    expect(screen.getByRole("alert")).toHaveTextContent("만들지 못했어요.");
    expect(button("할 일 만들기")).toHaveAttribute("aria-busy", "false");
    expect(refusal.reportLateCreateRefusal).not.toHaveBeenCalled();
  });

  it.each([
    ["the stop of the Grid in view", '<div data-grid-stop="a" tabindex="0" id="next"></div><button data-app-role="add-button"></button>'],
    ["the task window there", '<div data-app-role="task-window" tabindex="-1" id="next"></div><div data-grid-stop="a" tabindex="0"></div>'],
    ["the + of a page without a Grid", '<button data-app-role="add-button" id="next"></button>'],
  ])("closed later gives the focus to %s, not to what opened it", async (_label, html) => {
    const opener = document.body.appendChild(document.createElement("button"));
    ask({ ...task, title: "우유" }, opener);
    const next = document.body.appendChild(document.createElement("div"));
    next.innerHTML = html;
    await go("/");
    // Forward again, what opened it is not asked for either.
    await go("/trash");
    await enter();
    expect(next.querySelector("#next")).toHaveFocus();
    opener.remove();
    next.remove();
  });
});

describe("the page behind it", () => {
  it("does not get the focus, which stays on what had it, its caret too", () => {
    const behind = document.createElement("input");
    document.body.append(behind);
    ask({ ...task, title: "가나다라" });
    act(() => {
      title().focus();
      title().setSelectionRange(2, 2);
    });
    act(() => behind.focus());
    expect(title()).toHaveFocus();
    expect([title().selectionStart, title().selectionEnd]).toEqual([2, 2]);
    act(() => button("취소").focus());
    act(() => behind.focus());
    expect(button("취소")).toHaveFocus();
    behind.remove();
  });
});

it.each(["취소", "닫기"])("a held Enter on %s closes it and presses nothing that gets the focus", async (name) => {
  const opener = document.body.appendChild(document.createElement("button"));
  ask(task, opener);
  button(name).focus();
  fireEvent.keyDown(button(name), { key: "Enter" });
  fireEvent.click(button(name));
  await waitFor(() => expect(opener).toHaveFocus());
  expect(fireEvent.keyDown(opener, { key: "Enter", repeat: true })).toBe(false);
  opener.remove();
});

it("says that the Grid is full before anything is typed, each kind in its own place", () => {
  grid.full = "work";
  ask(task);
  expect(screen.getByRole("alert")).toHaveTextContent("빈 칸이 없어요. 다른 프로젝트를 골라 주세요.");
  fireEvent.click(screen.getByRole("radio", { name: "프로젝트" }));
  expect(screen.getAllByRole("alert").map(({ textContent }) => textContent)).toEqual(["빈 칸이 없어요. 항목을 옮기거나 지워 주세요."]);
});

describe("the parent field", () => {
  const search = () => screen.queryByRole<HTMLInputElement>("combobox", { name: "프로젝트 검색" });
  const rows = () => screen.getAllByRole("option").map((row) => row.getAttribute("aria-label"));
  const press = (key: string, init: object = {}) => settle(() => void fireEvent.keyDown(document.activeElement!, { key, ...init }));
  const open = (request: CreateDialogRequest) => settle(() => useQuickCaptureStore.getState().openCreateDialog(request));
  const noParent: CreateDialogRequest = { kind: "bit", grid: HOME, parentId: null };

  it("is the open list without a parent, the title first, and on the Calendar its search", async () => {
    await open(noParent);
    expect(title()).toHaveFocus();
    expect(search()).toBeInTheDocument();
    act(() => useQuickCaptureStore.getState().closeCreateDialog());
    page.path = "/calendar/weekly";
    again();
    await open({ ...noParent, title: "우유" });
    expect(search()).toHaveFocus();
    act(() => useQuickCaptureStore.getState().closeCreateDialog());
    await open({ kind: "bit", grid: HOME, parentId: "work" });
    expect(title()).toHaveFocus();
  });

  it("takes a title and three presses of Enter to make one task", async () => {
    await open(noParent);
    type("우유");
    await press("Enter");
    expect(search()).toHaveFocus();
    await press("Enter");
    expect(title()).toHaveFocus();
    expect(title().selectionStart).toBe(2);
    await press("Enter", { repeat: true });
    expect(createItem).not.toHaveBeenCalled();
    fireEvent.keyUp(document.activeElement!, { key: "Enter" });
    await press("Enter");
    expect(requests()).toHaveLength(1);
    expect(requests()[0]).toMatchObject({ kind: "bit", title: "우유", parentId: expect.stringMatching(/work|trip/) });
  });

  it("changes the parent, marks the present one in both groups, and drops the menu's cell, not the focus's", async () => {
    const cell = document.body.appendChild(document.createElement("div"));
    cell.dataset.gridPage = "work";
    cell.innerHTML = '<div data-grid-cell="4,3" tabindex="-1"></div>';
    page.path = "/grid/work";
    again();
    const at = { cell: { x: 4, y: 3 }, returnTo: { page: "work", x: 4, y: 3 } };
    await open({ ...task, title: "우유", ...at });
    await settle(() => fireEvent.click(button("변경")));
    expect(search()).toHaveFocus();
    expect(rows().filter((name) => name?.includes("현재"))).toHaveLength(2);
    await settle(() => fireEvent.click(screen.getAllByRole("option", { name: /^여행/ })[0]));
    expect(search()).toBeNull();
    expect(title()).toHaveFocus();
    await enter();
    expect(requests()).toMatchObject([{ parentId: "trip", cell: undefined }]);
    await waitFor(() => expect(cell.firstElementChild).toHaveFocus());
    cell.remove();
  });

  it("gives the cell back with the first parent, and to a project", async () => {
    const at = { cell: { x: 4, y: 3 } };
    for (const kind of ["할 일", "프로젝트"]) {
      await open({ ...task, title: "우유", ...at });
      await settle(() => fireEvent.click(button("변경")));
      await settle(() => fireEvent.click(screen.getAllByRole("option", { name: /^여행/ })[0]));
      if (kind === "할 일") {
        await settle(() => fireEvent.click(button("변경")));
        await settle(() => fireEvent.click(screen.getAllByRole("option", { name: /^Work/ })[0]));
      } else fireEvent.click(screen.getByRole("radio", { name: kind }));
      await enter();
      expect(requests().at(-1)).toMatchObject({ parentId: "work", ...at });
    }
  });

  it("closes only its list with Esc, and without a parent the window", async () => {
    await open(task);
    await settle(() => fireEvent.click(button("변경")));
    await press("Escape");
    expect(search()).toBeNull();
    expect(button("변경")).toHaveFocus();
    act(() => useQuickCaptureStore.getState().closeCreateDialog());
    await open(noParent);
    act(() => search()!.focus());
    await press("Escape");
    expect(dialog()).toBeNull();
  });

  it("reads a chosen parent that went away as none, and asks again with the title kept", async () => {
    await open({ kind: "bit", grid: HOME, parentId: "work", title: "우유" });
    act(() => button("변경").focus());
    world.nodes.work = { ...work, deletedAt: 1 };
    await settle(again);
    expect(title()).toHaveValue("우유");
    expect(search()).toHaveFocus();
    expect(rows().every((name) => name?.startsWith("여행"))).toBe(true);
    world.nodes.work = work;
    await settle(again);
    expect(search()).toBeInTheDocument();
  });

  it("stands as it was sent while a save runs", async () => {
    let answer = (() => {}) as (outcome: CreateOutcome) => void;
    createItem.mockReturnValue(new Promise<CreateOutcome>((resolve) => (answer = resolve)));
    await open({ kind: "bit", grid: HOME, parentId: "work", title: "우유" });
    await enter();
    world.nodes.work = undefined;
    await settle(again);
    expect(search()).toBeNull();
    expect(screen.getByText("Work")).toBeInTheDocument();
    await settle(() => answer({ outcome: "no-target" }));
    expect(screen.getByRole("alert")).toHaveTextContent("이 프로젝트에는 만들 수 없어요. 다른 프로젝트를 골라 주세요.");
    expect(search()).toBeInTheDocument();
  });

  it("stays when the opened Grid goes away while the task goes elsewhere, its project side dimmed", async () => {
    await open({ ...task, title: "우유", parentId: "trip" });
    world.nodes.work = { ...work, archivedAt: 1 };
    await settle(again);
    expect(title()).toHaveValue("우유");
    expect(screen.getByRole("radio", { name: "프로젝트" })).toHaveAttribute("aria-disabled", "true");
    expect(screen.getByRole("radiogroup", { name: "종류" })).toHaveAccessibleDescription("이 프로젝트는 열 수 없어요");
  });

  it("tells a refusal by its toast when it finds the opened Grid gone", async () => {
    createItem.mockResolvedValue({ outcome: "no-target" });
    await open({ ...task, title: "우유" });
    await enter();
    expect(screen.getByRole("alert")).toBeInTheDocument();
    world.nodes.work = undefined;
    await settle(again);
    expect(dialog()).toBeNull();
    expect(refusal.showCreateFailed).toHaveBeenCalledExactlyOnceWith("우유");
  });

  it("does not tell a save that could not be confirmed as failed when the Grid goes away after it", async () => {
    createItem.mockResolvedValue({ outcome: "refused", place: "Work", error: new WriteOutcomeUnknownError(null) });
    await open({ ...task, title: "우유" });
    await enter();
    world.nodes.work = undefined;
    await settle(again);
    expect(dialog()).toBeNull();
    expect(refusal.showCreateFailed).not.toHaveBeenCalled();
  });

  it("tells a create that failed as its Grid went away, whatever the refusal said", async () => {
    let answer = (() => {}) as (outcome: CreateOutcome) => void;
    createItem.mockReturnValue(new Promise<CreateOutcome>((resolve) => (answer = resolve)));
    await open({ ...task, title: "우유" });
    await enter();
    const error = new WriteOutcomeUnknownError(false);
    await settle(() => {
      answer({ outcome: "refused", place: "Work", error });
      world.nodes.work = undefined;
    });
    await settle(again);
    expect(dialog()).toBeNull();
    expect(refusal.reportLateCreateRefusal).toHaveBeenCalledExactlyOnceWith(error, "우유");
  });

  it("tells a parent that filled up once, by its field, after a refusal too", async () => {
    createItem.mockResolvedValue({ outcome: "refused", place: "Work", error: new WriteRejectedError("x", { code: "cell_taken" }) });
    await open({ ...task, title: "우유" });
    await enter();
    grid.full = "work";
    await settle(again);
    expect(screen.getAllByRole("alert").map(({ textContent }) => textContent)).toEqual(["빈 칸이 없어요. 다른 프로젝트를 골라 주세요."]);
  });

  it("gives 변경 the focus when Esc closes the list from anywhere in it", async () => {
    await open(task);
    await settle(() => fireEvent.click(button("변경")));
    act(() => document.querySelector<HTMLElement>('[data-slot="parent-box"] [data-slot="scroll-viewport"]')!.focus());
    await press("Escape");
    expect(button("변경")).toHaveFocus();
  });

  it("makes nothing in the present parent while another is searched for", async () => {
    await open({ ...task, title: "우유" });
    await settle(() => fireEvent.click(button("변경")));
    fireEvent.change(search()!, { target: { value: "여행" } });
    await enter({ metaKey: true });
    expect(createItem).not.toHaveBeenCalled();
    expect(search()).toHaveFocus();
  });

  it("makes nothing in the present parent once the list went into another, until it is back", async () => {
    world.nodes.inner = { ...trip, id: "inner", title: "안쪽", parentId: "trip", level: 1 };
    await open({ ...task, title: "우유" });
    await settle(() => fireEvent.click(button("변경")));
    await settle(() => fireEvent.click(document.querySelectorAll('[data-slot="row-into"]')[0]));
    expect(screen.getByRole("listbox", { name: "여행" })).toBeInTheDocument();
    await enter({ metaKey: true });
    expect(createItem).not.toHaveBeenCalled();
    expect(search()).toHaveFocus();
    await press("ArrowLeft");
    await enter({ metaKey: true });
    expect(requests()).toMatchObject([{ parentId: "work" }]);
  });

  it("keeps a chosen parent that was moved in another tab", async () => {
    await open({ kind: "bit", grid: HOME, parentId: "work", title: "우유" });
    world.nodes.work = { ...work, parentId: "trip", level: 1, title: "Work 2" };
    await settle(again);
    expect(screen.getByText("Work 2")).toBeInTheDocument();
    await enter();
    expect(requests()).toMatchObject([{ parentId: "work" }]);
  });

  it("closes the list of 변경 with the kind", async () => {
    await open(task);
    await settle(() => fireEvent.click(button("변경")));
    fireEvent.click(screen.getByRole("radio", { name: "프로젝트" }));
    fireEvent.click(screen.getByRole("radio", { name: "할 일" }));
    expect(search()).toBeNull();
  });
});
