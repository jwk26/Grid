import "@testing-library/jest-dom/vitest";
import { act, cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { useLayoutEffect, useRef, type ComponentProps, type ReactNode } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { tellFakeChange } from "@/hooks/fake-hook-test-utils";
import { GRID_COLS, GRID_ROWS } from "@/lib/constants";
import { baseEntities } from "@/lib/db/boundary-cases";
import { useLocaleStore } from "@/stores/locale-store";
import { useQuickCaptureStore } from "@/stores/quick-capture-store";
import { useTriageStore } from "@/stores/triage-store";
import type { Bit, Node } from "@/types";
import { Launcher } from "./launcher";

const route = vi.hoisted(() => ({ pathname: "/", bit: null as string | null, push: vi.fn() }));
vi.mock("next/navigation", async () => {
  const { useFakeChange } = await import("@/hooks/fake-hook-test-utils");
  return {
    useRouter: () => ({ push: route.push }),
    usePathname: () => {
      useFakeChange();
      return route.pathname;
    },
    useSearchParams: () => {
      useFakeChange();
      return new URLSearchParams(route.bit === null ? "" : `bit=${route.bit}`);
    },
  };
});
const presence = vi.hoisted(() => ({ isPresent: true }));
vi.mock("motion/react", async () => {
  const { useFakeChange } = await import("@/hooks/fake-hook-test-utils");
  return {
    AnimatePresence: ({ children }: { children: ReactNode }) => <>{children}</>,
    motion: {
      div: ({ animate, exit, initial, variants, ...props }: ComponentProps<"div"> & Record<string, unknown>) => {
        void [animate, exit, initial, variants];
        return <div {...props} />;
      },
    },
    useIsPresent: () => {
      useFakeChange();
      return presence.isPresent;
    },
  };
});
const fake = vi.hoisted(() => ({
  createItem: vi.fn(), openIdea: vi.fn(), openItem: vi.fn(), isOffline: vi.fn(() => false),
  offline: vi.fn(), ideaToast: vi.fn(), refusal: vi.fn(), failed: vi.fn(),
}));
vi.mock("@/hooks/use-create-item", () => ({ useCreateItem: () => fake.createItem }));
vi.mock("@/hooks/use-open-idea", () => ({ useOpenIdea: () => fake.openIdea }));
vi.mock("@/hooks/use-open-item", () => ({ useOpenItem: () => fake.openItem }));
vi.mock("@/lib/db/connection", () => ({ getConnectionMonitor: () => ({ isOffline: fake.isOffline }) }));
vi.mock("@/lib/feedback/offline-write", () => ({ reportOfflineWrite: fake.offline }));
vi.mock("@/lib/feedback/create-toast", () => ({ showIdeaToast: fake.ideaToast }));
vi.mock("@/lib/feedback/create-refusal", () => ({ reportCreateRefusal: fake.refusal, showCreateFailed: fake.failed }));

const store = vi.hoisted(() => ({
  nodes: [] as unknown[], bits: [] as unknown[], hits: [] as unknown[], occupied: new Set<string>(),
  listeners: new Set<() => void>(), hold: null as Promise<void> | null,
}));
vi.mock("@/lib/db/datastore", () => {
  const read = {
    getNode: async (id: string) => (store.nodes as Node[]).find((node) => node.id === id),
    getAllActiveNodes: async () => store.nodes,
    getAllActiveBits: async () => store.bits,
    getGridOccupancy: async () => store.occupied,
    searchAll: async (query: string) => {
      await store.hold;
      return (store.hits as { item: { title: string } }[]).filter(({ item }) => item.title.includes(query));
    },
  };
  return {
    liveRead: (reader: (from: typeof read) => Promise<unknown>) => ({
      subscribe: ({ next }: { next: (value: unknown) => void }) => {
        let isOn = true;
        const emit = () => void reader(read).then((value) => isOn && next(value));
        store.listeners.add(emit);
        emit();
        return { unsubscribe: () => { isOn = false; store.listeners.delete(emit); } };
      },
    }),
  };
});

const node = (id: string, title: string, more: Partial<Node> = {}): Node => ({
  ...baseEntities.node, id, title, parentId: null, level: 0, systemRole: null, deletedAt: null, archivedAt: null, mtime: 1, ...more,
});
const task = (id: string, title: string, more: Partial<Bit> = {}): Bit => ({ ...baseEntities.bit, id, title, parentId: "site", mtime: 2, ...more });
const hit = (title: string, more: object = {}) => ({ type: "bit", item: task(title, title), mtime: 1, parentPath: ["사이트 개편"], parentNodeId: "site", ...more });

const onCreateIdea = vi.fn();
const flush = () => act(async () => void (await new Promise((done) => setTimeout(done))));
const input = () => screen.getByRole("combobox");
const names = () => screen.getAllByRole("option").map((row) => row.getAttribute("aria-label"));
const selected = () => screen.queryAllByRole("option", { selected: true }).map((row) => row.getAttribute("aria-label"));
const chips = () => Array.from(document.querySelectorAll('[data-part="chip"]'), (chip) => chip.textContent);
const change = async (update: () => void) => {
  update();
  act(() => store.listeners.forEach((emit) => emit()));
  await flush();
};
const isOpen = () => useQuickCaptureStore.getState().activeOverlay === "launcher";
const press = (key: string, more = {}) => fireEvent.keyDown(input(), { key, ...more });
const type = async (text: string) => {
  fireEvent.change(input(), { target: { value: text } });
  await flush();
};

async function openOn(pathname = "/", more: { bit?: string; opener?: boolean } = {}) {
  route.pathname = pathname;
  route.bit = more.bit ?? null;
  window.history.replaceState(null, "", pathname + (more.bit ? `?bit=${more.bit}` : ""));
  const view = () => (<><button type="button">card</button><Launcher onCreateIdea={onCreateIdea} /></>);
  const { rerender } = render(view());
  if (more.opener !== false) screen.getByText("card").focus();
  fireEvent.keyDown(document.activeElement ?? document.body, { key: "k", metaKey: true });
  await flush();
  return {
    redraw: async () => {
      rerender(view());
      act(tellFakeChange);
      await flush();
    },
  };
}

beforeEach(() => {
  vi.stubGlobal("ResizeObserver", class { observe() {} disconnect() {} });
  useLocaleStore.setState({ language: "ko" });
  useQuickCaptureStore.setState({ activeOverlay: null, createDialog: null });
  store.nodes = [node("site", "사이트 개편"), node("deep", "블로그", { parentId: "site", level: 2 }), node("inbox", "Inbox", { systemRole: "inbox" })];
  store.bits = [task("t1", "문구 쓰기"), task("i1", "여행", { parentId: "inbox", mtime: 9 })];
  store.hits = [];
  store.occupied = new Set();
  store.hold = null;
  fake.isOffline.mockReturnValue(false);
  fake.openItem.mockResolvedValue("performed");
  fake.openIdea.mockResolvedValue("performed");
  fake.createItem.mockResolvedValue({ outcome: "created" });
  onCreateIdea.mockResolvedValue("new-idea");
});
afterEach(() => {
  cleanup();
  document.body.innerHTML = "";
  // The key that a test pressed is let go.
  for (const key of ["Enter", "Tab", "Backspace", "Escape", "ArrowRight", "ArrowLeft"]) fireEvent.keyUp(window, { key });
  vi.clearAllMocks();
  useTriageStore.setState({ externalScratchRemoval: null });
});

describe("the launcher, empty", () => {
  it("opens with Cmd+K, a Hangul keyboard's too, on the actions and the last edited", async () => {
    await openOn("/grid/site");
    expect(screen.getByRole("dialog", { name: "런처" })).toHaveAttribute("data-kind", "launcher");
    expect(input()).toHaveFocus();
    expect(names()).toEqual([
      "아이디어 추가", "프로젝트 추가, 사이트 개편에 추가", "할 일 추가, 사이트 개편에 추가",
      "여행, 아이디어", "문구 쓰기, 사이트 개편", "블로그, 사이트 개편", "사이트 개편, 홈",
    ]);
    expect(selected()).toEqual(["아이디어 추가"]);
    expect(input()).toHaveAttribute("aria-activedescendant", screen.getByRole("option", { selected: true }).id);
    act(() => useQuickCaptureStore.getState().closeAll());
    fireEvent.keyDown(document.body, { key: "ㅏ", code: "KeyK", ctrlKey: true });
    expect(isOpen()).toBe(true);
  });

  it("says where a new item goes on Home, and speaks English", async () => {
    useLocaleStore.setState({ language: "en" });
    await openOn();
    expect(names().slice(0, 3)).toEqual(["Add idea", "Add project, Add to Home", "Add task, Choose a parent project"]);
  });

  it("dims the project in a level 2 Grid with its reason, and the arrows pass it", async () => {
    await openOn("/grid/deep");
    const dimmed = screen.getByRole("option", { name: "프로젝트 추가, 이미 가장 깊은 층이에요" });
    expect(dimmed).toHaveAttribute("aria-disabled", "true");
    press("ArrowDown");
    expect(selected()).toEqual(["할 일 추가, 블로그에 추가"]);
    fireEvent.pointerMove(dimmed, { movementX: 3 });
    fireEvent.click(dimmed);
    expect(selected()).toEqual(["할 일 추가, 블로그에 추가"]);
    expect(isOpen()).toBe(true);
  });

  it("dims a full Home on a page outside a Grid, and everything of a Grid that cannot be opened", async () => {
    store.occupied = new Set(Array.from({ length: GRID_COLS * GRID_ROWS }, (_, i) => `${i % GRID_COLS},${Math.floor(i / GRID_COLS)}`));
    await openOn("/trash");
    expect(names().slice(0, 3)).toEqual(["아이디어 추가", "프로젝트 추가, 빈 칸이 없어요", "할 일 추가, 상위 프로젝트 고르기"]);
    cleanup();
    useQuickCaptureStore.getState().closeAll();
    await openOn("/grid/gone");
    expect(names().slice(0, 3)).toEqual(["아이디어 추가", "프로젝트 추가, 이 프로젝트는 열 수 없어요", "할 일 추가, 이 프로젝트는 열 수 없어요"]);
  });

  it("opens the windows of the + surface with Enter on an action, once", async () => {
    await openOn("/grid/site");
    press("Enter");
    expect(useQuickCaptureStore.getState()).toMatchObject({ activeOverlay: "scratch", idea: { opener: screen.getByText("card") } });
    cleanup();
    fireEvent.keyUp(window, { key: "Enter" });
    useQuickCaptureStore.getState().closeAll();
    await openOn("/grid/site");
    press("ArrowDown");
    expect(press("Enter")).toBe(false);
    expect(useQuickCaptureStore.getState()).toMatchObject({ createDialog: { kind: "node", grid: { id: "site", level: 1 } }, createOpener: screen.getByText("card") });
    expect(isOpen()).toBe(false);
    // Held, it reaches nothing that opened.
    expect(fireEvent.keyDown(document.body, { key: "Enter", repeat: true })).toBe(false);
  });

  it("asks for a parent on the Calendar, whatever its Pool shows", async () => {
    await openOn("/calendar/weekly");
    press("ArrowUp");
    press("ArrowDown");
    press("ArrowDown");
    press("ArrowDown");
    press("Enter");
    expect(useQuickCaptureStore.getState().createDialog).toMatchObject({ kind: "bit", parentId: "ask" });
    expect(useQuickCaptureStore.getState().createDialog).not.toHaveProperty("defaultParentId");
  });
});

describe("closing", () => {
  it("gives the focus back with Esc and with a press outside, and keeps nothing typed", async () => {
    await openOn();
    await type("1");
    expect(input()).toHaveValue("1");
    expect(press("Escape")).toBe(false);
    expect(isOpen()).toBe(false);
    expect(screen.getByText("card")).toHaveFocus();
    // Held, it goes no further.
    expect(fireEvent.keyDown(document.body, { key: "Escape", repeat: true })).toBe(false);
    fireEvent.keyUp(document.body, { key: "Escape" });

    fireEvent.keyDown(document.body, { key: "k", metaKey: true });
    await flush();
    expect(input()).toHaveValue("");
    fireEvent.click(document.querySelector('[data-slot="launcher-backdrop"]')!);
    expect(isOpen()).toBe(false);
    expect(screen.getByText("card")).toHaveFocus();
  });

  it("keeps the typing when the page under it takes the focus, and gives it to that when it closes", async () => {
    await openOn();
    const field = document.createElement("input");
    const toaster = document.createElement("div");
    toaster.setAttribute("data-sonner-toaster", "");
    toaster.innerHTML = "<button>Undo</button>";
    document.body.append(field, toaster);
    field.focus();
    expect(input()).toHaveFocus();
    toaster.querySelector("button")!.focus();
    expect(input()).not.toHaveFocus();
    input().focus();
    press("Escape");
    // What had it is there still.
    expect(screen.getByText("card")).toHaveFocus();
    fireEvent.keyUp(document.body, { key: "Escape" });
    const row = document.createElement("button");
    document.body.append(row);
    row.focus();
    fireEvent.keyDown(document.body, { key: "k", metaKey: true });
    await flush();
    row.remove();
    field.focus();
    press("Escape");
    expect(field).toHaveFocus();
  });

  it("goes away for a question of the page, which would lie under it, and gives the focus back after it", async () => {
    await openOn();
    await type("정리");
    const question = document.createElement("div");
    question.setAttribute("role", "alertdialog");
    question.innerHTML = "<button>Cancel change</button>";
    document.body.append(question);
    question.querySelector("button")!.focus();
    expect(isOpen()).toBe(false);
    expect(question.querySelector("button")).toHaveFocus();
    // `false`: a key of the typing does not answer it unseen.
    for (const key of ["Enter", " ", "Escape"]) expect(fireEvent.keyDown(question.querySelector("button")!, { key })).toBe(false);
    await new Promise((done) => setTimeout(done, 550));
    expect(fireEvent.keyDown(question.querySelector("button")!, { key: "Enter" })).toBe(true);
    question.remove();
    await waitFor(() => expect(screen.getByText("card")).toHaveFocus());
  });

  it("goes away for a removal told on the Ideas page once its panel is drawn, which no key answers at once", async () => {
    await openOn("/grid/inbox");
    const removal = { scratchId: "i1", lifecycle: null } as unknown as NonNullable<ReturnType<typeof useTriageStore.getState>["externalScratchRemoval"]>;
    act(() => useTriageStore.setState({ externalScratchRemoval: removal }));
    expect(isOpen()).toBe(true);
    function Panel() {
      const lifecycle = useTriageStore((state) => state.externalScratchRemoval?.lifecycle);
      const ref = useRef<HTMLButtonElement>(null);
      useLayoutEffect(() => ref.current?.focus(), [lifecycle]);
      return lifecycle ? <div role="alertdialog"><button ref={ref} type="button">Pause</button></div> : null;
    }
    render(<Panel />);
    act(() => useTriageStore.setState({ externalScratchRemoval: { ...removal, lifecycle: "delete" } }));
    expect(isOpen()).toBe(false);
    expect(screen.getByText("Pause")).toHaveFocus();
    expect(fireEvent.keyDown(screen.getByText("Pause"), { key: "Enter" })).toBe(false);
    expect(fireEvent.keyDown(screen.getByText("Pause"), { key: "Enter", repeat: true })).toBe(false);
    fireEvent.keyUp(document.body, { key: "Enter" });
    await new Promise((done) => setTimeout(done, 550));
  });

  it("keeps its text under a restoring screen, which lies above it", async () => {
    await openOn();
    await type("정리");
    const screenAbove = document.createElement("div");
    screenAbove.setAttribute("data-app-role", "restoring-screen");
    screenAbove.innerHTML = '<div role="alertdialog" tabindex="-1"></div>';
    document.body.append(screenAbove);
    screenAbove.querySelector<HTMLElement>("[role]")!.focus();
    expect(isOpen()).toBe(true);
    expect(input()).toHaveValue("정리");
  });

  it("does nothing more while it fades out", async () => {
    const { redraw } = await openOn("/grid/site");
    presence.isPresent = false;
    await redraw();
    expect(screen.getByRole("dialog").closest("[data-state]")).toHaveAttribute("data-state", "closed");
    press("Enter");
    route.pathname = "/trash";
    await redraw();
    presence.isPresent = true;
    expect(useQuickCaptureStore.getState()).toMatchObject({ activeOverlay: "launcher", createDialog: null });
    // Its Esc is heard by what is open by then.
    expect(screen.getByRole("dialog")).toBeInTheDocument();
  });

  it("leaves an Esc and an Enter of a composition to it", async () => {
    await openOn();
    press("Escape", { keyCode: 229, isComposing: true });
    press("Enter", { keyCode: 229, isComposing: true });
    press("ArrowDown", { keyCode: 229, isComposing: true });
    expect(isOpen()).toBe(true);
    expect(selected()).toEqual(["아이디어 추가"]);
  });

  it.each([
    ["the page", () => { route.pathname = "/trash"; }],
    ["the task window under it", () => { route.bit = null; }],
  ])("closes and makes nothing when %s changes", async (_name, change) => {
    const { redraw } = await openOn("/grid/site", { bit: "t1" });
    change();
    await redraw();
    expect(isOpen()).toBe(false);
    expect(fake.createItem).not.toHaveBeenCalled();
  });

  it("closes when its Grid goes to Trash, not when it was opened over one", async () => {
    await openOn("/grid/site");
    store.nodes = [node("site", "사이트 개편", { deletedAt: 1 })];
    act(() => store.listeners.forEach((emit) => emit()));
    await flush();
    expect(isOpen()).toBe(false);
    cleanup();
    await openOn("/grid/site");
    act(() => store.listeners.forEach((emit) => emit()));
    await flush();
    expect(isOpen()).toBe(true);
  });
});

describe("typing", () => {
  it("lists what matches with the letters marked, and the three add rows", async () => {
    store.hits = [hit("사례 정리"), hit("정리", { type: "scratch", parentPath: [] })];
    await openOn("/grid/site");
    await type("정리");
    expect(names()).toEqual([
      "사례 정리, 사이트 개편", "정리, 아이디어", "'정리' 아이디어로 추가",
      "'정리' 프로젝트로 추가, 사이트 개편에 추가", "'정리' 할 일로 추가, 사이트 개편에 추가",
    ]);
    expect(selected()).toEqual(["사례 정리, 사이트 개편"]);
    expect(within(screen.getAllByRole("option")[0]).getByText("정리").tagName).toBe("MARK");
    expect(screen.getAllByRole("group").map((group) => group.getAttribute("data-section"))).toEqual(["bit", "idea", "add"]);
  });

  it("says that nothing was found above the add rows", async () => {
    await openOn();
    await type("없는 것");
    expect(screen.getByRole("status")).toHaveTextContent("찾는 항목이 없어요");
    expect(selected()).toEqual(["'없는 것' 아이디어로 추가"]);
  });

  it("acts on nothing that was found for an earlier text", async () => {
    store.hits = [hit("가나")];
    await openOn();
    await type("가");
    let release = () => {};
    store.hold = new Promise((done) => { release = done; });
    fireEvent.change(input(), { target: { value: "나" } });
    press("Enter");
    expect(screen.queryAllByRole("option")).toEqual([]);
    expect(fake.openItem).not.toHaveBeenCalled();
    release();
    await flush();
    expect(selected()).toEqual(["가나, 사이트 개편"]);
  });

  it("shows the rest of a group in place, on the first of it", async () => {
    store.hits = Array.from({ length: 7 }, (_, i) => hit(`할${i}`));
    await openOn();
    await type("할");
    fireEvent.click(screen.getByRole("option", { name: "할 일 2개 더 보기" }));
    expect(names().filter((name) => /^할\d/.test(name ?? ""))).toHaveLength(7);
    expect(selected()).toEqual(["할5, 사이트 개편"]);
    await type("할1");
    expect(selected()).toEqual(["할1, 사이트 개편"]);
  });

  it("selects the row under a pointer that moves, not one that is drawn under it", async () => {
    store.hits = [hit("나1"), hit("나2")];
    await openOn();
    await type("나");
    const second = screen.getAllByRole("option")[1];
    const move = (movementX: number) => {
      const event = new MouseEvent("pointermove", { bubbles: true });
      Object.defineProperties(event, { movementX: { value: movementX }, movementY: { value: 0 } });
      fireEvent(second, event);
    };
    move(0);
    expect(selected()).toEqual(["나1, 사이트 개편"]);
    move(2);
    expect(selected()).toEqual(["나2, 사이트 개편"]);
  });
});

describe("opening a result", () => {
  it.each([
    [{ type: "node", item: node("n1", "찾기"), parentPath: [] }, { kind: "node", id: "n1", parentId: null }],
    [{ item: task("b1", "찾기") }, { kind: "bit", id: "b1", parentId: "site" }],
    [
      { type: "chunk", item: { ...baseEntities.chunk, id: "c1", title: "찾기" }, parentBitId: "b1", parentNodeId: undefined, grandparentNodeId: "site" },
      { kind: "bit", id: "b1", parentId: "site", stepId: "c1" },
    ],
  ])("opens %# and leaves the focus to it", async (more, asked) => {
    store.hits = [hit("찾기", more)];
    await openOn();
    await type("찾기");
    press("Enter");
    await flush();
    expect(fake.openItem).toHaveBeenCalledExactlyOnceWith(asked);
    expect(isOpen()).toBe(false);
    expect(document.body).toHaveFocus();
  });

  it("opens an idea, and stays when the page did not go", async () => {
    store.hits = [hit("생각", { type: "scratch", parentPath: [], item: task("i9", "생각") })];
    fake.openIdea.mockResolvedValueOnce("blocked");
    await openOn();
    await type("생각");
    press("Enter");
    await flush();
    expect(isOpen()).toBe(true);
    expect(input()).toHaveFocus();
    fireEvent.keyUp(input(), { key: "Enter" });
    press("Enter");
    await flush();
    expect(fake.openIdea.mock.calls).toEqual([["i9"], ["i9"]]);
    expect(isOpen()).toBe(false);
  });
});

describe("creating", () => {
  const addRow = (kind: string) => screen.getByRole("option", { name: new RegExp(`^'.*' ${kind}로 추가`) });

  it("makes a project and a task in the Grid in view, closed at once", async () => {
    await openOn("/grid/site");
    await type(" 새 것 ");
    fireEvent.click(addRow("프로젝트"));
    expect(isOpen()).toBe(false);
    expect(screen.getByText("card")).toHaveFocus();
    expect(fake.createItem).toHaveBeenCalledExactlyOnceWith({ kind: "node", title: "새 것", parentId: "site" });
    await flush();
    expect([fake.refusal, fake.failed].flatMap((mock) => mock.mock.calls)).toEqual([]);
  });

  it("makes an idea by the inbox's own way, with its toast", async () => {
    await openOn();
    await type("새 생각");
    press("Enter");
    await flush();
    expect(onCreateIdea).toHaveBeenCalledExactlyOnceWith("새 생각");
    expect(fake.ideaToast).toHaveBeenCalledExactlyOnceWith("새 생각", expect.any(Function));
    fake.ideaToast.mock.calls[0][1]();
    expect(fake.openIdea).toHaveBeenCalledWith("new-idea");
  });

  it("asks for the parent of a task outside a Grid, the text its title", async () => {
    await openOn();
    await type("우유 사기");
    fireEvent.click(addRow("할 일"));
    await flush();
    expect(chips()).toEqual(["할 일 추가", "우유 사기"]);
    expect(input()).toHaveAttribute("placeholder", "어느 프로젝트에 만들까요?");
    expect(input()).toHaveValue("");
    expect(fake.createItem).not.toHaveBeenCalled();
    expect(useQuickCaptureStore.getState().createDialog).toBeNull();
  });

  it("sends nothing offline and keeps the text", async () => {
    fake.isOffline.mockReturnValue(true);
    await openOn("/grid/site");
    await type("새 것");
    press("Enter");
    fireEvent.click(addRow("할 일"));
    expect(fake.offline.mock.calls).toEqual([["ko"], ["ko"]]);
    expect(input()).toHaveValue("새 것");
    expect([fake.createItem.mock.calls, onCreateIdea.mock.calls]).toEqual([[], []]);
  });

  it("tells a refusal, a Grid that filled up meanwhile and a refused idea", async () => {
    const error = new Error("no");
    for (const [outcome, kind] of [[{ outcome: "refused", error, place: null }, "할 일"], [{ outcome: "full", place: null }, "프로젝트"], [{ outcome: "no-target" }, "할 일"]] as const) {
      fake.createItem.mockResolvedValueOnce(outcome);
      await openOn("/grid/site");
      await type("새 것");
      fireEvent.click(addRow(kind));
      await flush();
      cleanup();
    }
    expect(fake.refusal.mock.calls).toEqual([[error, "새 것"]]);
    expect(fake.failed.mock.calls).toEqual([["새 것"], ["새 것"]]);
    onCreateIdea.mockRejectedValueOnce(error);
    await openOn();
    await type("생각");
    press("Enter");
    await waitFor(() => expect(fake.refusal).toHaveBeenLastCalledWith(error, "생각"));
    expect(fake.ideaToast).not.toHaveBeenCalled();
  });
});

/** A press and its release. */
const tap = (key: string, more = {}) => {
  const went = press(key, more);
  fireEvent.keyUp(document.activeElement ?? document.body, { key });
  return went;
};
const dialog = () => useQuickCaptureStore.getState().createDialog;

/** `Tab` on 할 일 추가, on the page given. */
async function chipOn(pathname: string, kind: "아이디어" | "프로젝트" | "할 일" = "할 일") {
  const view = await openOn(pathname);
  for (let i = 0; i < ["아이디어", "프로젝트", "할 일"].indexOf(kind); i += 1) tap("ArrowDown");
  expect(tap("Tab")).toBe(false);
  await flush();
  return view;
}

describe("a chip", () => {
  it("takes the title and makes the task in the Grid in view", async () => {
    await chipOn("/grid/site");
    expect(chips()).toEqual(["할 일 추가"]);
    expect(screen.getByRole("combobox", { name: "제목" })).toHaveFocus();
    expect(names()).toEqual(["제목, 사이트 개편", "자세히 설정…, 마감 · 중요도"]);
    tap("Enter");
    tap("Tab");
    expect(isOpen()).toBe(true);
    await type(" 배너 ");
    expect(names()[0]).toBe("배너, 사이트 개편");
    tap("Enter");
    expect(fake.createItem).toHaveBeenCalledExactlyOnceWith({ kind: "bit", title: "배너", parentId: "site" });
    expect(isOpen()).toBe(false);
    expect(screen.getByText("card")).toHaveFocus();
  });

  it("makes a project on Home and an idea, which has no more to set", async () => {
    await chipOn("/", "프로젝트");
    await type("이사");
    expect(names()).toEqual(["이사, 홈", "자세히 설정…"]);
    tap("Enter");
    expect(fake.createItem).toHaveBeenCalledExactlyOnceWith({ kind: "node", title: "이사", parentId: null });
    cleanup();
    await chipOn("/", "아이디어");
    await type("생각");
    expect(names()).toEqual(["생각, 아이디어"]);
    tap("Enter", { metaKey: true });
    expect([dialog(), onCreateIdea.mock.calls]).toEqual([null, []]);
    tap("Enter");
    await flush();
    expect(onCreateIdea).toHaveBeenCalledExactlyOnceWith("생각");
  });

  it("drops the text that found the action, and nothing on another row", async () => {
    store.hits = [hit("할 일 목록")];
    await openOn("/grid/site");
    await type("할 일");
    tap("Tab");
    expect(chips()).toEqual([]);
    expect(input()).toHaveValue("할 일");
    tap("ArrowUp");
    tap("Tab");
    await flush();
    expect(chips()).toEqual(["할 일 추가"]);
    expect(input()).toHaveValue("");
  });

  it.each([["Backspace"], ["Escape"]])("goes with %s in an empty input, one a press, back to its action", async (key) => {
    await chipOn("/");
    await type("우유");
    tap("Enter");
    await flush();
    expect(chips()).toHaveLength(2);
    // Held since the text it cleared: no further.
    expect(press(key, { repeat: true })).toBe(false);
    expect(chips()).toHaveLength(2);
    expect(tap(key)).toBe(false);
    await flush();
    expect(chips()).toEqual(["할 일 추가"]);
    expect(input()).toHaveValue("우유");
    await type("");
    press(key);
    expect(fireEvent.keyDown(input(), { key, repeat: true })).toBe(false);
    fireEvent.keyUp(input(), { key });
    await flush();
    expect(chips()).toEqual([]);
    expect(isOpen()).toBe(true);
    expect(selected()).toEqual(["할 일 추가, 상위 프로젝트 고르기"]);
  });

  it("leaves a Backspace in a text to the text, and closes with Esc over one", async () => {
    await chipOn("/grid/site");
    await type("배너");
    expect(tap("Backspace")).toBe(true);
    expect(chips()).toEqual(["할 일 추가"]);
    tap("Escape");
    expect(isOpen()).toBe(false);
  });

  it("opens the create dialog with what there is, once, and its row does the same", async () => {
    await chipOn("/grid/site");
    await type("배너");
    expect(press("Enter", { metaKey: true })).toBe(false);
    expect(dialog()).toMatchObject({ kind: "bit", parentId: "site", title: "배너", grid: { id: "site", level: 1 } });
    expect(useQuickCaptureStore.getState().createOpener).toBe(screen.getByText("card"));
    expect(fireEvent.keyDown(document.body, { key: "Enter", metaKey: true, repeat: true })).toBe(false);
    fireEvent.keyUp(document.body, { key: "Enter" });
    cleanup();
    useQuickCaptureStore.setState({ createDialog: null });
    await chipOn("/grid/site", "프로젝트");
    fireEvent.click(screen.getByRole("option", { name: "자세히 설정…" }));
    expect(dialog()).toMatchObject({ kind: "node", grid: { id: "site", level: 1 }, title: undefined });
    cleanup();
    await chipOn("/trash");
    await type("배너");
    tap("Enter", { ctrlKey: true });
    expect(dialog()).toMatchObject({ kind: "bit", parentId: "ask", title: "배너", grid: { id: null, level: 0 } });
    expect(fake.createItem).not.toHaveBeenCalled();
  });

  it("stops at too long a title, and at a Grid that fills up", async () => {
    await chipOn("/", "프로젝트");
    await type("가".repeat(101));
    expect(names()[0]).toContain("제목을 100자 이하로 줄여 주세요");
    expect(selected()).toEqual([]);
    tap("Enter");
    tap("Enter", { metaKey: true });
    expect(isOpen()).toBe(true);
    await type("이사");
    await change(() => { store.occupied = new Set(Array.from({ length: GRID_COLS * GRID_ROWS }, (_, i) => `${i % GRID_COLS},${Math.floor(i / GRID_COLS)}`)); });
    expect(names()[0]).toBe("이사, 빈 칸이 없어요");
    tap("Enter");
    expect([isOpen(), fake.createItem.mock.calls]).toEqual([true, []]);
  });

  it.each([["Tab", {}], ["Enter", { metaKey: true }]])("does a %s in the middle of a syllable once it has ended, once", async (key, more) => {
    await openOn("/grid/site");
    if (key === "Enter") { tap("ArrowDown"); tap("ArrowDown"); tap("Tab"); await flush(); }
    await type(key === "Tab" ? "할 일" : "배너");
    expect(press(key, { ...more, keyCode: 229, isComposing: true })).toBe(false);
    await flush();
    expect(chips()).toEqual(key === "Tab" ? [] : ["할 일 추가"]);
    fireEvent.compositionEnd(input());
    await flush();
    if (key === "Tab") return expect([chips(), (input() as HTMLInputElement).value]).toEqual([["할 일 추가"], ""]);
    expect(dialog()).toMatchObject({ title: "배너", parentId: "site" });
    // The same press sent again, plain, does not reach the dialog.
    expect(fireEvent.keyDown(document.body, { key, ...more })).toBe(false);
  });

  it("ends a syllable that such a key leaves open, and leaves Shift+Tab alone", async () => {
    await openOn("/grid/site");
    fireEvent.compositionStart(input());
    await type("할 일");
    input().addEventListener("blur", () => fireEvent.compositionEnd(input()), { once: true });
    expect(tap("Tab", { shiftKey: true, isComposing: true })).toBe(false);
    await new Promise((done) => setTimeout(done, 130));
    expect(chips()).toEqual([]);
    tap("Tab", { isComposing: true });
    await waitFor(() => expect(chips()).toEqual(["할 일 추가"]));
    expect(input()).toHaveValue("");
    expect(input()).toHaveFocus();
  });

  it("does a Tab that comes after the end of the syllable at once", async () => {
    await openOn("/grid/site");
    await type("할 일");
    fireEvent.compositionEnd(input());
    tap("Tab", { keyCode: 229 });
    await flush();
    expect(chips()).toEqual(["할 일 추가"]);
  });

  it("sends nothing offline and keeps the title", async () => {
    fake.isOffline.mockReturnValue(true);
    await chipOn("/grid/site");
    await type("배너");
    tap("Enter");
    expect(input()).toHaveValue("배너");
    expect([fake.offline.mock.calls, fake.createItem.mock.calls]).toEqual([[["ko"]], []]);
  });
});

describe("the parent list", () => {
  const full = (parentId: string) =>
    Array.from({ length: GRID_COLS * GRID_ROWS }, (_, i) => task(`f${i}`, `f${i}`, { parentId, x: i % GRID_COLS, y: Math.floor(i / GRID_COLS) }));
  beforeEach(() => {
    store.nodes = [
      node("site", "사이트 개편", { mtime: 9, x: 0 }), node("content", "콘텐츠", { parentId: "site", level: 1, mtime: 8 }),
      node("blog", "블로그", { parentId: "content", level: 2, mtime: 1 }), node("chores", "집안일", { mtime: 7, x: 1 }),
      node("read", "독서", { mtime: 2, x: 2 }), node("inbox", "Inbox", { systemRole: "inbox" }),
    ];
    store.bits = [];
  });
  async function askOn(pathname = "/") {
    const view = await chipOn(pathname);
    await type("우유");
    tap("Enter");
    await flush();
    return view;
  }
  const FIRST = [
    "사이트 개편, 홈, 안에 프로젝트 있음", "콘텐츠, 사이트 개편, 안에 프로젝트 있음", "집안일, 홈",
    "사이트 개편, 안에 프로젝트 있음", "집안일", "독서",
  ];

  it.each([["/"], ["/calendar/weekly"], ["/grid/inbox"], ["/trash"]])("follows the title of a task on %s, and makes it in the project chosen", async (pathname) => {
    await askOn(pathname);
    expect(screen.getByRole("combobox", { name: "어느 프로젝트에 만들까요?" })).toHaveFocus();
    expect(names()).toEqual(FIRST);
    expect(selected()).toEqual([FIRST[0]]);
    expect(input()).toHaveAttribute("aria-activedescendant", screen.getByRole("option", { selected: true }).id);
    tap("ArrowDown");
    tap("Enter");
    expect(fake.createItem).toHaveBeenCalledExactlyOnceWith({ kind: "bit", title: "우유", parentId: "content" });
    expect(isOpen()).toBe(false);
  });

  it("does not go on from the title to the first project with a held Enter", async () => {
    await chipOn("/");
    await type("우유");
    press("Enter");
    await flush();
    press("Enter", { repeat: true });
    expect(fake.createItem).not.toHaveBeenCalled();
  });

  it("goes into a project and back to the row it left", async () => {
    await askOn();
    for (let i = 0; i < 3; i += 1) tap("ArrowDown");
    expect(tap("ArrowRight")).toBe(false);
    await flush();
    expect(names()).toEqual(["콘텐츠, 안에 프로젝트 있음"]);
    press("ArrowRight");
    // Held, it is taken before anything hears it.
    expect(fireEvent.keyDown(input(), { key: "ArrowRight", repeat: true })).toBe(false);
    fireEvent.keyUp(input(), { key: "ArrowRight" });
    await flush();
    expect(names()).toEqual(["블로그"]);
    expect(document.querySelector('[data-slot="parent-place"]')).toHaveTextContent("홈›사이트 개편›콘텐츠");
    expect(tap("ArrowRight")).toBe(true);
    tap("ArrowLeft");
    await flush();
    expect(selected()).toEqual(["콘텐츠, 안에 프로젝트 있음"]);
    fireEvent.click(document.querySelector('[data-slot="parent-place"]')!);
    await flush();
    expect(selected()).toEqual([FIRST[3]]);
    expect(tap("ArrowLeft")).toBe(true);
  });

  it("finds projects at every level, and returns to the search from inside one", async () => {
    await askOn();
    await type("콘텐");
    expect(names()).toEqual(["콘텐츠, 사이트 개편, 안에 프로젝트 있음"]);
    const field = input() as HTMLInputElement;
    field.setSelectionRange(0, 0);
    expect(tap("ArrowRight")).toBe(true);
    field.setSelectionRange(0, 2);
    expect(tap("ArrowRight")).toBe(true);
    field.setSelectionRange(2, 2);
    // Held to the end of the text, it goes no further.
    expect(press("ArrowRight", { repeat: true })).toBe(true);
    expect(input()).toHaveValue("콘텐");
    tap("ArrowRight");
    await flush();
    expect([field.value, names()]).toEqual(["", ["블로그"]]);
    tap("ArrowLeft");
    await flush();
    expect([field.value, selected()]).toEqual(["콘텐", ["콘텐츠, 사이트 개편, 안에 프로젝트 있음"]]);
    await type("없는 것");
    expect(screen.getByRole("status")).toHaveTextContent("찾는 항목이 없어요");
    tap("Enter");
    expect(fake.createItem).not.toHaveBeenCalled();
  });

  it("passes a full project, whose arrow still goes in", async () => {
    store.bits = full("site");
    await askOn();
    expect(names()[0]).toBe("사이트 개편, 빈 칸이 없어요, 안에 프로젝트 있음");
    expect(selected()).toEqual([FIRST[1]]);
    const row = screen.getAllByRole("option")[0];
    fireEvent.click(row);
    expect(isOpen()).toBe(true);
    fireEvent.click(row.querySelector('[data-slot="row-into"]')!);
    await flush();
    expect(names()).toEqual(["콘텐츠, 안에 프로젝트 있음"]);
    tap("ArrowLeft");
    await flush();
    // It cannot take the selection.
    expect(selected()).toEqual([]);
    tap("ArrowDown");
    expect(selected()).toEqual([FIRST[1]]);
  });

  it("never moves the selection to another project by itself", async () => {
    await askOn();
    const nodes = store.nodes as Node[];
    await change(() => { store.nodes = nodes.map((one) => (one.id === "read" ? { ...one, mtime: 99 } : one)); });
    expect(names()[0]).toBe("독서, 홈");
    expect(selected()).toEqual([FIRST[0]]);
    await change(() => { store.nodes = nodes.filter(({ id }) => id !== "site"); });
    expect(selected()).toEqual([]);
    tap("Enter");
    expect([isOpen(), fake.createItem.mock.calls]).toEqual([true, []]);
    tap("ArrowDown");
    tap("Enter");
    expect(fake.createItem).toHaveBeenCalledExactlyOnceWith({ kind: "bit", title: "우유", parentId: "chores" });
  });

  it("falls back from a project that goes away, with nothing selected", async () => {
    await askOn();
    tap("ArrowRight");
    await flush();
    await change(() => { store.nodes = (store.nodes as Node[]).filter(({ id }) => id !== "site"); });
    expect(names()).toEqual(["집안일, 홈", "독서, 홈", "집안일", "독서"]);
    expect(selected()).toEqual([]);
  });

  it("says that there is no project, and still opens the dialog", async () => {
    store.nodes = [node("inbox", "Inbox", { systemRole: "inbox" })];
    await askOn();
    expect(screen.getByRole("status")).toHaveTextContent("아직 프로젝트가 없어요");
    tap("Enter", { metaKey: true });
    expect(dialog()).toMatchObject({ kind: "bit", parentId: "ask", title: "우유" });
  });

  it("lets the second press of a double click that made the task reach nothing behind it, nor one on what opened it", async () => {
    await askOn();
    const card = screen.getByText("card");
    const heard = vi.fn();
    card.addEventListener("pointerdown", heard);
    card.addEventListener("click", heard);
    fireEvent.click(document.querySelector('[data-slot="launcher-backdrop"]')!, { detail: 2 });
    expect(isOpen()).toBe(true);
    fireEvent.click(screen.getAllByRole("option")[1], { detail: 1, clientX: 40, clientY: 40 });
    expect(isOpen()).toBe(false);
    const pressAt = (clientX: number, more = {}) => {
      fireEvent(card, new MouseEvent("pointerdown", { bubbles: true, cancelable: true, clientX, clientY: 40, ...more }));
      fireEvent.click(card, { detail: 2, clientX, clientY: 40 });
    };
    pressAt(41);
    pressAt(41);
    expect(heard).not.toHaveBeenCalled();
    // One elsewhere is the user's own, and so is what follows it.
    pressAt(60);
    pressAt(41);
    expect(heard).toHaveBeenCalledTimes(4);
    expect(fake.createItem).toHaveBeenCalledOnce();
  });

  it("leaves a right-click there, a later press, and a double click in the field to the user", async () => {
    await askOn();
    const heard = vi.fn();
    const down = (target: Element, more = {}) =>
      fireEvent(target, new MouseEvent("pointerdown", { bubbles: true, cancelable: true, clientX: 40, clientY: 40, ...more }));
    fireEvent.click(input(), { detail: 1, clientX: 40, clientY: 40 });
    down(input());
    expect(fireEvent.mouseDown(input(), { detail: 2 })).toBe(true);
    const card = screen.getByText("card");
    card.addEventListener("pointerdown", heard);
    const outside = () => fireEvent.click(document.querySelector('[data-slot="launcher-backdrop"]')!, { detail: 1, clientX: 40, clientY: 40 });
    outside();
    down(card, { button: 2 });
    expect(heard).toHaveBeenCalledTimes(1);
    cleanup();
    await openOn();
    const later = screen.getByText("card");
    later.addEventListener("pointerdown", heard);
    outside();
    await new Promise((done) => setTimeout(done, 520));
    down(later);
    expect(heard).toHaveBeenCalledTimes(2);
  });

  it("gives the dialog the project selected, and starts anew the next time", async () => {
    await askOn();
    tap("ArrowRight");
    await flush();
    tap("Backspace");
    await flush();
    expect(input()).toHaveValue("우유");
    tap("Enter");
    await flush();
    expect(names()).toEqual(FIRST);
    tap("Enter", { metaKey: true });
    expect(dialog()).toMatchObject({ kind: "bit", parentId: "site", title: "우유" });
  });

  it("keeps the title offline, and tells a project that went away as it was chosen", async () => {
    fake.isOffline.mockReturnValue(true);
    await askOn();
    tap("Enter");
    expect(chips()).toHaveLength(2);
    expect(fake.offline).toHaveBeenCalledExactlyOnceWith("ko");
    fake.isOffline.mockReturnValue(false);
    fake.createItem.mockResolvedValueOnce({ outcome: "no-target" });
    tap("Enter");
    await flush();
    expect(fake.failed).toHaveBeenCalledExactlyOnceWith("우유");
  });

  it("says what the keys do, in English too", async () => {
    useLocaleStore.setState({ language: "en" });
    const keys = () => Array.from(document.querySelectorAll('[data-slot="launcher-footer"] > span'), (one) => one.textContent);
    await chipOn("/grid/site");
    expect(keys()).toEqual(["⌘↵More options", "⌫Remove action"]);
    await type("a".repeat(201));
    expect(keys()).toEqual(["⌫Remove action"]);
    await type("a");
    tap("ArrowDown");
    expect(keys()).toEqual(["↵Open", "⌘↵More options", "⌫Remove action"]);
    tap("ArrowUp");
    expect(keys()).toEqual(["↵Create task in 사이트 개편", "⌘↵More options", "⌫Remove action"]);
    cleanup();
    await askOn();
    expect(keys()).toEqual(["↵Create in 사이트 개편", "→Open", "⌘↵More options", "⌫Back to title"]);
    tap("ArrowRight");
    await flush();
    expect(keys()).toContain("←Back");
    await type("집");
    expect(keys()).not.toContain("←Back");
  });

  it("runs nothing with the second press of a double click, on whatever the first drew there", async () => {
    await openOn();
    await type("우유");
    fireEvent.click(screen.getByRole("option", { name: /할 일로 추가/ }), { detail: 1 });
    await flush();
    fireEvent.click(screen.getAllByRole("option")[2], { detail: 2 });
    fireEvent.click(document.querySelector('[data-slot="row-into"]')!, { detail: 2 });
    await flush();
    expect(names()).toEqual(FIRST);
    expect([isOpen(), fake.createItem.mock.calls]).toEqual([true, []]);
  });
});
