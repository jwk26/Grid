import "@testing-library/jest-dom/vitest";
import { DndContext } from "@dnd-kit/core";
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { isEscapeLayerOpen } from "@/hooks/use-escape-layers";
import { resetAppForUserChange } from "@/lib/auth/user-change";
import { WriteOfflineError, WriteOutcomeUnknownError, WriteRejectedError } from "@/lib/db/write-errors";
import { enterGrid } from "@/lib/grid-stop";
import { openLauncher } from "@/lib/launcher-open";
import { pressEnter } from "@/lib/locale/ime-test-utils";
import { useGridFocusStore } from "@/stores/grid-focus-store";
import { useLocaleStore } from "@/stores/locale-store";
import { useQuickAddStore } from "@/stores/quick-add-store";
import { useQuickCaptureStore } from "@/stores/quick-capture-store";
import { useToastAnchorStore } from "@/stores/toast-anchor-store";
import type { Bit } from "@/types";
import { GridView } from "./grid-view";

vi.setConfig({ testTimeout: 20_000 });
vi.stubGlobal("ResizeObserver", class { observe() {} disconnect() {} });
/** jsdom measures nothing: a letter is 10 wide, and a cell 100 with no gap. */
const measure = () => {
  vi.spyOn(HTMLElement.prototype, "clientWidth", "get").mockReturnValue(1800);
  vi.spyOn(HTMLElement.prototype, "getBoundingClientRect").mockImplementation(function (this: HTMLElement) {
    return { width: (this.textContent ?? "").length * 10 } as DOMRect;
  });
};

type Outcome = { outcome: string; error?: unknown };
type Placed = (cell: { x: number; y: number }) => void;
const createItem = vi.hoisted(() => vi.fn());
const toasts = vi.hoisted(() => ({ reportCreateRefusal: vi.fn(), showCreateFailed: vi.fn(), reportOfflineWrite: vi.fn() }));
const state = vi.hoisted(() => ({ offline: false, pathname: "/", bits: [] as unknown[], occupied: new Set<string>() }));
const push = vi.hoisted(() => vi.fn());
const session = vi.hoisted(() => ({ phase: "ready" }));
vi.mock("@/hooks/use-create-item", () => ({ useCreateItem: () => createItem }));
vi.mock("@/lib/feedback/create-refusal", () => toasts);
vi.mock("@/lib/auth/session", () => ({ getSessionController: () => ({ getState: () => session }) }));
vi.mock("@/lib/feedback/offline-write", () => ({ reportOfflineWrite: toasts.reportOfflineWrite }));
vi.mock("@/lib/db/connection", () => ({ getConnectionMonitor: () => ({ isOffline: () => state.offline }) }));
vi.mock("next/navigation", () => ({
  usePathname: () => state.pathname,
  useRouter: () => ({ push }),
  useSearchParams: () => new URLSearchParams(window.location.search),
}));
vi.mock("@/lib/db/datastore", () => ({ getDataStore: () => Promise.resolve({ getGridOccupancy: async () => state.occupied }) }));
vi.mock("@/hooks/use-card-counts", async () => {
  const { readCounts } = await import("@/hooks/card-counts-test-utils");
  return { useCardCounts: () => readCounts };
});
vi.mock("@/hooks/use-aging-inputs", () => ({ useAgingInputs: () => new Map() }));
vi.mock("@/hooks/use-grid-data", () => ({ useGridData: () => ({ nodes: [], bits: state.bits, isLoading: false }) }));

const bit = (over: Partial<Bit>): Bit =>
  ({
    id: "b", title: "Bit", description: "", icon: "Folder", deadline: null, deadlineAllDay: false, priority: null, status: "active", parentId: "p",
    x: 0, y: 0, mtime: 0, createdAt: 0, deletedAt: null, archivedAt: null, version: 1, pastDeadlineDismissed: false, ...over,
  }) as Bit;

/** The library's own start a drag with any press; the app's do not. */
const NO_SENSORS: [] = [];
const view = (parentId: string | null = null) => (
  <>
    <button type="button">outside</button>
    <ol data-sonner-toaster="">
      <li>
        <button type="button">toast</button>
      </li>
    </ol>
    <DndContext sensors={NO_SENSORS}>
      <GridView level={parentId === null ? 0 : 1} parentId={parentId} />
    </DndContext>
  </>
);
const cell = (x: number, y: number) => document.querySelector<HTMLElement>(`[data-grid-cell="${x},${y}"]`)!;
const field = () => document.querySelector<HTMLFormElement>('[data-part="quickadd"]');
const input = () => field()!.querySelector("input")!;
const down = (target: Element, init = {}) => fireEvent.pointerDown(target, { button: 0, isPrimary: true, pointerType: "mouse", ...init });
/** A press as the browser sends it: the pressed cell takes the focus before the click. */
const press = (target: HTMLElement, init = {}) => {
  down(target, init);
  if (fireEvent.mouseDown(target, init)) act(() => target.focus());
  fireEvent.pointerUp(target, init);
  fireEvent.click(target, { detail: 1 });
};
const type = (value: string) => fireEvent.change(input(), { target: { value } });
const openAt = (x: number, y: number, parentId: string | null = null) => {
  state.pathname = parentId === null ? "/" : `/grid/${parentId}`;
  window.history.replaceState(null, "", state.pathname);
  const result = render(view(parentId));
  press(cell(x, y));
  return result;
};

beforeEach(() => {
  createItem.mockReturnValue(new Promise(() => {}));
  useLocaleStore.setState({ language: "ko" });
  useGridFocusStore.setState({ cells: {} });
  Object.assign(state, { offline: false, pathname: "/", bits: [], occupied: new Set() });
  session.phase = "ready";
});
afterEach(async () => {
  cleanup();
  // A menu gives the focus back a moment after it is gone.
  await new Promise((resolve) => setTimeout(resolve));
  fireEvent.keyUp(window);
  useQuickCaptureStore.setState({ activeOverlay: null });
  useToastAnchorStore.setState({ dragActive: false });
  window.history.replaceState(null, "", "/");
  vi.clearAllMocks();
  vi.restoreAllMocks();
});

describe("opening the quick-add field", () => {
  it.each([
    [null, "ko", "프로젝트"],
    [null, "en", "Project"],
    ["p", "ko", "할 일"],
    ["p", "en", "Task"],
  ] as const)("a click on an empty cell of %s names the field in %s", (parentId, language, name) => {
    useLocaleStore.setState({ language });
    openAt(5, 1, parentId);
    expect(screen.getByRole("textbox", { name })).toHaveFocus();
    expect(input()).toHaveAttribute("placeholder", name);
    expect(field()).toHaveStyle({ "--quickadd-x": "5", "--quickadd-y": "1" });
    expect(field()!.closest('[role="grid"]')).toBeNull();
  });

  it("a tap opens it, and Enter on the focused cell, once for a held key", () => {
    render(view());
    press(cell(2, 2), { pointerType: "touch" });
    expect(input()).toHaveFocus();
    fireEvent.keyDown(input(), { key: "Escape" });
    fireEvent.keyDown(cell(2, 2), { key: "Enter", repeat: true });
    expect(field()).toBeNull();
    fireEvent.keyDown(cell(2, 2), { key: "Enter" });
    expect(input()).toHaveFocus();
    expect(screen.queryByRole("menu")).toBeNull();
  });

  it("a screen reader's click opens it, after an ordinary press elsewhere too", () => {
    render(view());
    down(screen.getByText("outside"));
    fireEvent.click(cell(4, 4), { detail: 0 });
    expect(input()).toHaveFocus();
    expect(useGridFocusStore.getState().cells.home).toEqual({ x: 4, y: 4 });
  });

  it("a press that began elsewhere, by another button or a second finger opens nothing", () => {
    render(view());
    down(cell(1, 1));
    fireEvent.click(cell(2, 1), { detail: 1 });
    for (const init of [{ button: 2 }, { isPrimary: false }]) {
      down(cell(1, 1), init);
      fireEvent.click(cell(1, 1), { detail: 1 });
    }
    expect(field()).toBeNull();
  });

  it("a card's cell opens no field", () => {
    state.bits = [bit({ x: 3 })];
    render(view("p"));
    press(cell(3, 0));
    expect(field()).toBeNull();
  });

  it("the press that closes a layer opens nothing, nor a click under one that opened meanwhile", () => {
    render(view());
    useQuickCaptureStore.setState({ activeOverlay: "entry" });
    down(cell(1, 1));
    useQuickCaptureStore.setState({ activeOverlay: null });
    fireEvent.click(cell(1, 1), { detail: 1 });
    expect(field()).toBeNull();
    // A pen's long press: its menu is open when the pen is lifted.
    down(cell(1, 1), { pointerType: "pen" });
    useQuickCaptureStore.setState({ activeOverlay: "entry" });
    fireEvent.click(cell(1, 1), { detail: 1 });
    expect(field()).toBeNull();
  });

  it("nothing opens while something is dragged; the press that ended a drag by key goes on to open", () => {
    render(view());
    useToastAnchorStore.setState({ dragActive: true });
    press(cell(1, 1));
    expect(field()).toBeNull();
    down(cell(1, 1));
    useToastAnchorStore.setState({ dragActive: false });
    fireEvent.click(cell(1, 1), { detail: 1 });
    expect(field()).not.toBeNull();
  });

  it("a screen reader's click on another cell only closes an open field", () => {
    openAt(5, 1);
    fireEvent.click(cell(8, 3), { detail: 0 });
    expect(field()).toBeNull();
  });

  it("a right-click keeps the cell's menu", () => {
    render(view());
    down(cell(1, 1), { button: 2 });
    fireEvent.contextMenu(cell(1, 1));
    expect(screen.getByRole("menu")).toBeInTheDocument();
    expect(field()).toBeNull();
  });

  it("the menu key keeps the cell's menu", () => {
    render(view());
    act(() => cell(1, 1).focus());
    fireEvent.keyDown(cell(1, 1), { key: "Enter", ctrlKey: true });
    expect(screen.getByRole("menu")).toBeInTheDocument();
    expect(field()).toBeNull();
  });
});

describe("the width of the field", () => {
  const cells = (text: string) => {
    type(text);
    return field()!.dataset.cells;
  };

  it("a task's grows with its text and shrinks again, up to a card in its row and the edge", () => {
    measure();
    state.bits = [bit({ id: "in row", x: 7, y: 1 }), bit({ id: "other row", x: 6, y: 2 })];
    openAt(5, 1, "p");
    expect(["", "abc", "a".repeat(12), "a".repeat(90), "a"].map(cells)).toEqual(["1", "1", "2", "2", "1"]);
    down(screen.getByText("outside"));
    press(cell(8, 4));
    expect(cells("a".repeat(90))).toBe("4");
    down(screen.getByText("outside"));
    press(cell(15, 4));
    expect(cells("a".repeat(90))).toBe("3");
  });

  it("a project's stays one cell", () => {
    measure();
    openAt(5, 1);
    expect(cells("a".repeat(90))).toBe("1");
  });

  it("fades the text that has gone out at the left", () => {
    openAt(5, 1);
    input().scrollLeft = 30;
    fireEvent.scroll(input());
    expect(input()).toHaveAttribute("data-scrolled");
    input().scrollLeft = 0;
    fireEvent.scroll(input());
    expect(input()).not.toHaveAttribute("data-scrolled");
  });

  it("fades the text that lies beyond the right end, but no placeholder and no rounded pixel", () => {
    let width = 0;
    vi.spyOn(HTMLInputElement.prototype, "scrollWidth", "get").mockImplementation(() => width);
    vi.spyOn(HTMLInputElement.prototype, "clientWidth", "get").mockReturnValue(50);
    openAt(5, 1);
    const at = (scrollLeft: number) => {
      input().scrollLeft = scrollLeft;
      fireEvent.scroll(input());
      return [input().hasAttribute("data-scrolled"), input().hasAttribute("data-more")];
    };
    width = 200;
    expect(at(0)).toEqual([false, false]);
    type("a".repeat(20));
    expect(at(0)).toEqual([false, true]);
    expect(at(80)).toEqual([true, true]);
    expect(at(149)).toEqual([true, false]);
    expect(at(150)).toEqual([true, false]);
  });

  it("does not fade the end that holds the caret", () => {
    vi.spyOn(HTMLInputElement.prototype, "scrollWidth", "get").mockReturnValue(200);
    vi.spyOn(HTMLInputElement.prototype, "clientWidth", "get").mockReturnValue(100);
    // A letter is 10 wide.
    Range.prototype.getBoundingClientRect = function () {
      return { width: this.toString().length * 10 } as DOMRect;
    };
    openAt(5, 1);
    type("a".repeat(20));
    input().scrollLeft = 50;
    // React follows no caret while the button is down.
    fireEvent.mouseUp(input());
    const at = (caret: number) => {
      input().setSelectionRange(caret, caret);
      fireEvent.keyUp(input(), { key: "ArrowRight" });
      return [input().hasAttribute("data-scrolled"), input().hasAttribute("data-more")];
    };
    // The last two are out of view: scrolled by the wheel.
    expect([5, 6, 7, 10, 13, 14, 15, 2, 19].map((caret) => at(caret))).toEqual([[false, true], [false, true], [true, true], [true, true], [true, true], [true, false], [true, false], [true, true], [true, true]]);
    delete (Range.prototype as Partial<Range>).getBoundingClientRect;
  });

  it("measures the right end again when the field's width changes", () => {
    let resize = () => {};
    vi.stubGlobal("ResizeObserver", class { constructor(read: () => void) { resize = read; } observe() {} disconnect() {} });
    let clientWidth = 200;
    vi.spyOn(HTMLElement.prototype, "clientWidth", "get").mockImplementation(() => clientWidth);
    vi.spyOn(HTMLInputElement.prototype, "scrollWidth", "get").mockReturnValue(100);
    openAt(5, 1);
    type("abc");
    expect(input()).not.toHaveAttribute("data-more");
    clientWidth = 50;
    act(() => resize());
    expect(input()).toHaveAttribute("data-more");
    vi.stubGlobal("ResizeObserver", class { observe() {} disconnect() {} });
  });
});

describe("creating from the field", () => {
  it.each([
    [null, { kind: "node", parentId: null }],
    ["p", { kind: "bit", parentId: "p" }],
  ])("Enter makes one item in the cell of %s and leaves the focus there", (parentId, made) => {
    openAt(5, 1, parentId);
    type("  여름 휴가 ");
    pressEnter(input(), "composing");
    pressEnter(input(), "after-compositionend");
    expect(createItem).not.toHaveBeenCalled();
    pressEnter(input(), "plain");
    expect(createItem).toHaveBeenCalledExactlyOnceWith({ ...made, title: "여름 휴가", cell: { x: 5, y: 1 } }, expect.any(Function));
    expect(field()).toBeNull();
    expect(cell(5, 1)).toHaveFocus();
    // Pressed again before the card is there, it opens no field over it.
    fireEvent.keyDown(cell(5, 1), { key: "Enter" });
    expect(field()).toBeNull();
  });

  it("the card that arrives takes the focus", () => {
    const { rerender } = openAt(5, 1, "p");
    type("치과");
    pressEnter(input(), "plain");
    state.bits = [bit({ id: "new", x: 5, y: 1 })];
    rerender(view("p"));
    expect(document.querySelector('[data-grid-stop="new"]')).toHaveFocus();
    // Moved away before the answer: its old cell takes a field again.
    state.bits = [bit({ id: "new", x: 9, y: 1 })];
    rerender(view("p"));
    press(cell(5, 1));
    expect(input()).toHaveFocus();
  });

  it("the focus follows an item whose cell was taken, unless the focus has gone elsewhere", () => {
    openAt(5, 1);
    type("a");
    pressEnter(input(), "plain");
    const onPlaced = createItem.mock.calls[0][1] as Placed;
    act(() => onPlaced({ x: 6, y: 1 }));
    expect(cell(6, 1)).toHaveFocus();
    act(() => screen.getByText("outside").focus());
    act(() => onPlaced({ x: 7, y: 1 }));
    expect(screen.getByText("outside")).toHaveFocus();
  });

  it("a cell refused as taken gives the focus on to the next one, unless the user has moved it, back to the typed cell too", () => {
    for (const isMoved of [false, true]) {
      state.bits = [];
      const { rerender } = openAt(5, 1, "p");
      type("a");
      pressEnter(input(), "plain");
      const onPlaced = createItem.mock.lastCall?.[1] as Placed;
      act(() => onPlaced({ x: 6, y: 1 }));
      state.bits = [bit({ id: "new", x: 6, y: 1 })];
      rerender(view("p"));
      if (isMoved) act(() => cell(5, 1).focus());
      state.bits = [];
      rerender(view("p"));
      act(() => onPlaced({ x: 7, y: 1 }));
      const goal = cell(isMoved ? 5 : 7, 1);
      expect(goal.contains(document.activeElement)).toBe(true);
      // Its new cell is spoken for until the card is there.
      act(() => cell(7, 1).focus());
      fireEvent.keyDown(cell(7, 1), { key: "Enter" });
      expect(field()).toBeNull();
      cleanup();
    }
  });

  it("a second placing takes the focus that the card took away with it, but no focus the user gave up before", () => {
    for (const isGivenUp of [false, true]) {
      openAt(5, 1);
      type("a");
      pressEnter(input(), "plain");
      const onPlaced = createItem.mock.lastCall?.[1] as Placed;
      if (isGivenUp) act(() => screen.getByText("outside").focus());
      act(() => onPlaced({ x: 5, y: 1 }));
      act(() => (document.activeElement as HTMLElement).blur());
      act(() => onPlaced({ x: 6, y: 1 }));
      expect(isGivenUp ? document.body : cell(6, 1)).toHaveFocus();
      cleanup();
    }
  });

  it.each([["", null], ["   ", null], ["a".repeat(101), null], ["a".repeat(201), "p"]])("%j is not sent and stays", (text, parentId) => {
    openAt(5, 1, parentId);
    type(text);
    pressEnter(input(), "plain");
    expect(createItem).not.toHaveBeenCalled();
    expect(input()).toHaveValue(text);
  });

  it("offline nothing is sent: the toast tells it and the text stays", () => {
    openAt(5, 1);
    type("a");
    state.offline = true;
    pressEnter(input(), "plain");
    expect(toasts.reportOfflineWrite).toHaveBeenCalledExactlyOnceWith("ko");
    expect(createItem).not.toHaveBeenCalled();
    expect(input()).toHaveValue("a");
  });

  it("a create that did not happen is told by a toast", async () => {
    const error = new Error("refused");
    for (const result of [{ outcome: "refused", error }, { outcome: "full" }, { outcome: "no-target" }] as Outcome[]) {
      // A field that came back would be told once more when its page goes.
      act(() => useQuickAddStore.setState({ open: null }));
      cleanup();
      createItem.mockResolvedValue(result);
      openAt(5, 1);
      type("a");
      await act(async () => void pressEnter(input(), "plain"));
    }
    expect(toasts.reportCreateRefusal).toHaveBeenCalledExactlyOnceWith(error, "a");
    expect(toasts.showCreateFailed.mock.calls).toEqual([["a"], ["a"]]);
  });
});

/** What each way out has in common: the thing that is pressed, focused or typed. */
const wayOut = {
  cell: () => press(cell(8, 3)),
  card: () => press(document.querySelector<HTMLElement>('[data-grid-stop="b"]')!),
  button: () => press(screen.getByText("outside")),
  "screen reader": () => void fireEvent.click(screen.getByText("outside"), { detail: 0 }),
  focus: () => act(() => screen.getByText("outside").focus()),
  Tab: () => void fireEvent.keyDown(input(), { key: "Tab" }),
  "Cmd+K": () => act(() => openLauncher()),
} as const;
const ways = Object.keys(wayOut) as (keyof typeof wayOut)[];
const heard = vi.fn();
const reason = () => field()!.querySelector('[data-slot="quickadd-reason"]');
const line = (n: number) => `제목을 ${n}자 이하로 줄여 주세요`;

describe("leaving the field", () => {
  beforeEach(() => {
    state.bits = [bit({ x: 1, y: 7 })];
  });

  it.each(ways)("by %s makes the item once and closes", (way) => {
    openAt(5, 1, "p");
    type(" 치과 ");
    wayOut[way]();
    expect(field()).toBeNull();
    expect(createItem).toHaveBeenCalledExactlyOnceWith({ kind: "bit", parentId: "p", title: "치과", cell: { x: 5, y: 1 } }, expect.any(Function));
  });

  it.each(ways)("by %s closes one with nothing but blanks, offline too", (way) => {
    openAt(5, 1, "p");
    type("  ");
    state.offline = true;
    wayOut[way]();
    expect(field()).toBeNull();
    expect(createItem).not.toHaveBeenCalled();
    expect(toasts.reportOfflineWrite).not.toHaveBeenCalled();
  });

  it.each(ways.flatMap((way) => [[way, "too long"], [way, "offline"]] as const))("by %s is held while nothing can be created (%s)", (way, why) => {
    openAt(5, 1, "p");
    const text = why === "offline" ? "치과" : "a".repeat(201);
    type(text);
    state.offline = why === "offline";
    screen.getByText("outside").addEventListener("click", heard);
    wayOut[way]();
    expect(input()).toHaveValue(text);
    expect(input()).toHaveFocus();
    expect(createItem).not.toHaveBeenCalled();
    expect(heard).not.toHaveBeenCalled();
    expect(push).not.toHaveBeenCalled();
    expect(useQuickCaptureStore.getState().activeOverlay).toBeNull();
    expect(toasts.reportOfflineWrite).toHaveBeenCalledTimes(why === "offline" ? 1 : 0);
    if (why === "too long") expect(reason()).toHaveTextContent(line(200));
  });

  it("a held press does nothing from its beginning, and the next one is itself again", () => {
    openAt(5, 1);
    type("a".repeat(101));
    const outside = screen.getByText("outside");
    for (const event of ["pointerdown", "mousedown", "touchstart", "contextmenu"]) outside.addEventListener(event, heard);
    down(outside, { button: 2 });
    expect(fireEvent.mouseDown(outside)).toBe(false);
    fireEvent.touchStart(outside);
    expect(fireEvent.contextMenu(outside)).toBe(false);
    expect(heard).not.toHaveBeenCalled();
    // A right-click has no click: the next press, on a toast, must not be lost with it.
    const toast = screen.getByText("toast");
    toast.addEventListener("click", heard);
    down(toast);
    fireEvent.click(toast, { detail: 1 });
    expect(heard).toHaveBeenCalledOnce();
    expect(input()).toHaveValue("a".repeat(101));
  });

  it("a key during a held press does not let its click through, and a click without a press is heard after it", () => {
    openAt(5, 1);
    type("a".repeat(101));
    const [outside, toast] = [screen.getByText("outside"), screen.getByText("toast")];
    for (const target of [outside, toast]) target.addEventListener("click", heard);
    down(outside);
    fireEvent.keyDown(input(), { key: "Backspace", repeat: true });
    fireEvent.pointerUp(outside);
    fireEvent.click(outside, { detail: 1 });
    expect(heard).not.toHaveBeenCalled();
    fireEvent.click(toast, { detail: 0 });
    expect(heard).toHaveBeenCalledOnce();
  });

  it("a press on another empty cell opens no field there, and a screen reader's neither; a right-click opens its menu", () => {
    openAt(5, 1);
    type("a");
    press(cell(8, 3));
    expect(field()).toBeNull();
    press(cell(8, 3));
    type("b");
    fireEvent.click(cell(9, 3), { detail: 0 });
    expect(field()).toBeNull();
    press(cell(8, 4));
    down(cell(9, 4), { button: 2 });
    fireEvent.contextMenu(cell(9, 4));
    expect(field()).toBeNull();
    expect(screen.getByRole("menu")).toBeInTheDocument();
    expect(createItem).toHaveBeenCalledTimes(2);
  });

  it("a press on a card makes the item and opens the card", () => {
    openAt(5, 1, "p");
    type("a");
    press(document.querySelector<HTMLElement>('[data-grid-stop="b"]')!);
    expect(createItem).toHaveBeenCalledOnce();
    expect(push).toHaveBeenCalledWith("/grid/p?bit=b");
  });

  it("Tab and Cmd+K leave the focus on the cell, which the launcher gives it back to", () => {
    openAt(5, 1);
    type("a");
    expect(fireEvent.keyDown(input(), { key: "Tab" })).toBe(true);
    expect(cell(5, 1)).toHaveFocus();
    press(cell(6, 6));
    act(() => openLauncher());
    const { activeOverlay, launcher } = useQuickCaptureStore.getState();
    expect(activeOverlay).toBe("launcher");
    // Not compared as a whole: a failure would print the page.
    expect(launcher.opener === cell(6, 6)).toBe(true);
  });

  it("Tab in a syllable is the keyboard's; the focus that it moves leaves the field", () => {
    openAt(5, 1);
    type("하");
    fireEvent.keyDown(input(), { key: "Tab", isComposing: true });
    expect(input()).toHaveValue("하");
    act(() => screen.getByText("outside").focus());
    expect(createItem).toHaveBeenCalledOnce();
    expect(screen.getByText("outside")).toHaveFocus();
  });

  it("the focus lost to nothing, on a toast or in a layer is not leaving", () => {
    openAt(5, 1);
    type("a");
    act(() => input().blur());
    down(screen.getByText("toast"));
    act(() => screen.getByText("toast").focus());
    const layer = document.body.appendChild(document.createElement("div"));
    layer.setAttribute("role", "dialog");
    layer.tabIndex = -1;
    act(() => layer.focus());
    expect(input()).toHaveValue("a");
    layer.remove();
  });

  it("a press beside the text keeps the focus in it", () => {
    openAt(5, 1);
    for (const target of [field()!, field()!.querySelector("kbd")!]) {
      down(target);
      // Not refused, the browser takes the focus to nothing.
      expect(fireEvent.mouseDown(target)).toBe(false);
      expect(input()).toHaveFocus();
    }
    expect(fireEvent.mouseDown(input())).toBe(true);
  });

  it("Enter makes one item, whatever follows it", () => {
    openAt(5, 1);
    type("a");
    pressEnter(input(), "plain");
    press(screen.getByText("outside"));
    expect(createItem).toHaveBeenCalledOnce();
  });

  /** The address first, as the browser and the router have it, then the drawing. */
  const goTo = (path: string, rerender: (ui: React.ReactElement) => void, parentId: string | null) => {
    window.history.replaceState(null, "", path);
    state.pathname = window.location.pathname;
    rerender(view(parentId));
  };

  it.each([
    ["a", 1],
    ["a".repeat(201), 0],
    ["", 0],
  ])("another page or a task window in the address takes the field away (%#)", (text, times) => {
    for (const [path, parentId] of [["/grid/q", "q"], ["/grid/p?bit=b", "p"]] as const) {
      createItem.mockClear();
      const { rerender, unmount } = openAt(5, 1, "p");
      type(text);
      goTo(path, rerender, parentId);
      expect(field()).toBeNull();
      expect(createItem).toHaveBeenCalledTimes(times);
      if (times) expect(createItem.mock.calls[0][0]).toMatchObject({ parentId: "p", title: text });
      goTo("/grid/p", rerender, "p");
      expect(field()).toBeNull();
      unmount();
    }
  });

  it("a step back to a page with no Grid makes it too; offline the text goes", () => {
    for (const offline of [false, true]) {
      const { unmount } = openAt(5, 1);
      type("a");
      state.offline = offline;
      window.history.replaceState(null, "", "/calendar");
      unmount();
      expect(useQuickAddStore.getState().open).toBeNull();
    }
    expect(createItem).toHaveBeenCalledOnce();
  });

  it("the next page that takes the focus makes a typed text once", () => {
    const { rerender } = openAt(5, 1, "p");
    type("a");
    enterGrid("p", "q");
    goTo("/grid/q", rerender, "q");
    expect(cell(0, 0)).toHaveFocus();
    expect(createItem).toHaveBeenCalledOnce();
    expect(createItem.mock.calls[0][0]).toMatchObject({ parentId: "p", title: "a" });
  });

  it.each([
    ["with text", " 여름 휴가 ", ["여름 휴가"]],
    ["too long a one", "a".repeat(201), ["a".repeat(201)]],
    ["empty", "", []],
    ["blank", "  ", []],
  ])("the Grid that goes under the same address makes nothing and names what was typed: %s", (_, text, told) => {
    const { unmount } = openAt(5, 1, "p");
    type(text);
    unmount();
    expect(useQuickAddStore.getState().open).toBeNull();
    expect(createItem).not.toHaveBeenCalled();
    expect(toasts.showCreateFailed.mock.calls).toEqual(told.map((title) => [title]));
  });

  it("names a syllable still being composed too", () => {
    const { unmount } = openAt(5, 1, "p");
    fireEvent.compositionStart(input());
    type("치ㄱ");
    unmount();
    expect(toasts.showCreateFailed).toHaveBeenCalledExactlyOnceWith("치ㄱ");
  });

  it.each(["entering", "session-expired", "account-deleting", "account-deleted", "load-failure"])("an account that goes (%s) makes and tells nothing", (phase) => {
    const { unmount } = openAt(5, 1, "p");
    type("a");
    session.phase = phase;
    unmount();
    expect(useQuickAddStore.getState().open).toBeNull();
    expect(createItem).not.toHaveBeenCalled();
    expect(toasts.showCreateFailed).not.toHaveBeenCalled();
  });

  it("another account takes the field before its page goes, and tells nothing", () => {
    const { unmount } = openAt(5, 1);
    type("a");
    act(() => resetAppForUserChange());
    expect(field()).toBeNull();
    unmount();
    expect(createItem).not.toHaveBeenCalled();
    expect(toasts.showCreateFailed).not.toHaveBeenCalled();
  });
});

describe("too long a title", () => {
  it("says why under the field until it fits", () => {
    openAt(5, 1);
    type("a".repeat(100));
    expect(reason()).toBeEmptyDOMElement();
    type(` ${"a".repeat(101)}`);
    expect(reason()).toHaveTextContent(line(100));
    expect(input()).toHaveAccessibleDescription(line(100));
    expect(input()).toBeInvalid();
    type("a");
    expect(reason()).toBeEmptyDOMElement();
    expect(input()).toBeValid();
  });
});

describe("Esc", () => {
  const escape = (target: Element = input()) => fireEvent.keyDown(target, { key: "Escape" });
  const question = () => screen.queryByRole("alertdialog");
  const answer = (name: string) => fireEvent.click(screen.getByRole("button", { name }));

  it("closes an empty field, blanks included, and gives the focus to the cell", () => {
    for (const text of ["", "  "]) {
      openAt(5, 1);
      type(text);
      expect(escape()).toBe(false);
      expect(field()).toBeNull();
      expect(cell(5, 1)).toHaveFocus();
      cleanup();
    }
  });

  it("one that ends a syllable does nothing", () => {
    openAt(5, 1);
    type("한");
    fireEvent.keyDown(input(), { key: "Escape", isComposing: true });
    expect(question()).toBeNull();
    expect(input()).toHaveValue("한");
  });

  it("closes it from a toast and with the focus on nothing, and is no other layer's", () => {
    render(view());
    for (const leave of [() => screen.getByText("toast").focus(), () => input().blur()]) {
      press(cell(5, 1));
      expect(isEscapeLayerOpen()).toBe(true);
      act(leave);
      escape(document.activeElement!);
      expect(field()).toBeNull();
      expect(cell(5, 1)).toHaveFocus();
      expect(isEscapeLayerOpen()).toBe(false);
    }
  });

  it.each(["a", "a".repeat(101)])("with text it asks; 취소 goes back to the text at once, 지우기 leaves nothing (%#)", (text) => {
    openAt(5, 1);
    type(text);
    state.offline = true;
    escape();
    expect(question()).toHaveAccessibleName("쓰던 글을 지울까요?");
    expect(question()).toHaveAccessibleDescription("지우면 되돌릴 수 없어요");
    expect(screen.getByRole("button", { name: "취소" })).toHaveFocus();
    answer("취소");
    expect(input()).toHaveFocus();
    expect(input()).toHaveValue(text);
    escape();
    escape(question()!);
    expect(input()).toHaveFocus();
    escape();
    answer("지우기");
    expect(field()).toBeNull();
    expect(cell(5, 1)).toHaveFocus();
    expect(createItem).not.toHaveBeenCalled();
    expect(toasts.reportOfflineWrite).not.toHaveBeenCalled();
  });

  it("a press or the focus in the question is not leaving", () => {
    openAt(5, 1);
    type("a");
    escape();
    down(screen.getByRole("button", { name: "취소" }));
    down(document.querySelector('[data-slot="alert-dialog-overlay"]')!);
    expect(createItem).not.toHaveBeenCalled();
    expect(question()).not.toBeNull();
  });

  it("a step back while it asks makes the item", () => {
    const { unmount } = openAt(5, 1);
    type("a");
    escape();
    window.history.replaceState(null, "", "/calendar");
    unmount();
    expect(createItem).toHaveBeenCalledOnce();
  });
});

describe("a create that is rolled back", () => {
  const refused = (error: unknown = new WriteRejectedError("refused", { code: "cell_taken" } as never)): Outcome => ({ outcome: "refused", error });
  /** Makes one in 5,1 and gives what answers it. */
  const make = (parentId: string | null = null) => {
    let answer: (outcome: Outcome) => void = () => {};
    createItem.mockReturnValueOnce(new Promise((resolve) => (answer = resolve)));
    const result = openAt(5, 1, parentId);
    type(" 치과 ");
    pressEnter(input(), "plain");
    return {
      ...result,
      answer: async (outcome: Outcome) => {
        await act(async () => answer(outcome));
        await act(() => new Promise((resolve) => setTimeout(resolve, 150)));
      },
    };
  };

  it.each([
    ["refused", refused()],
    ["unknown, not kept", refused(new WriteOutcomeUnknownError(false))],
    ["offline meanwhile", refused(new WriteOfflineError())],
  ])("%s: the field is back with its text and the focus, and makes a new one", async (_, outcome) => {
    const { answer } = make();
    await answer(outcome);
    expect(input()).toHaveValue("치과");
    expect(input()).toHaveFocus();
    expect(toasts.reportCreateRefusal).toHaveBeenCalledOnce();
    pressEnter(input(), "plain");
    expect(createItem).toHaveBeenCalledTimes(2);
  });

  it("a title longer than its cell is back with its end in view, where the caret is", async () => {
    vi.spyOn(HTMLInputElement.prototype, "scrollWidth", "get").mockReturnValue(300);
    const { answer } = make();
    await answer(refused());
    expect(input()!.scrollLeft).toBe(300);
  });

  it.each([
    ["made", { outcome: "created" }, 0],
    ["unsettled", refused(new WriteOutcomeUnknownError(null)), 1],
  ])("%s: no field", async (_, outcome, told) => {
    const { answer } = make();
    await answer(outcome);
    expect(field()).toBeNull();
    expect(toasts.reportCreateRefusal).toHaveBeenCalledTimes(told);
  });

  it("only its toast when the cell is taken, a layer, another field or a drag is there", async () => {
    const fading = document.createElement("div");
    fading.setAttribute("role", "dialog");
    fading.dataset.state = "closed";
    const blocks: (() => void)[] = [
      () => void (state.occupied = new Set(["5,1"])),
      () => useQuickCaptureStore.setState({ activeOverlay: "launcher" }),
      () => window.history.replaceState(null, "", "/?bit=b"),
      () => useToastAnchorStore.setState({ dragActive: true }),
      // One that fades out gives the focus back at its end.
      () => void document.body.appendChild(fading),
    ];
    for (const block of blocks) {
      const { answer } = make();
      block();
      await answer(refused());
      expect(field()).toBeNull();
      cleanup();
      fading.remove();
      state.occupied = new Set();
      useQuickCaptureStore.setState({ activeOverlay: null });
      useToastAnchorStore.setState({ dragActive: false });
      window.history.replaceState(null, "", "/");
    }
    const { answer } = make();
    press(cell(9, 4));
    type("다른 글");
    await answer(refused());
    expect(input()).toHaveValue("다른 글");
    expect(toasts.reportCreateRefusal).toHaveBeenCalledTimes(blocks.length + 1);
  });

  it("only its toast after the page was left, even when it is shown again", async () => {
    const { answer, rerender } = make("p");
    for (const page of ["q", "p"]) {
      state.pathname = `/grid/${page}`;
      rerender(view(page));
    }
    await answer(refused());
    expect(field()).toBeNull();
  });

  it("is not sent again by a page that was on its way, unless the text has changed", async () => {
    for (const isChanged of [false, true]) {
      createItem.mockClear();
      const { answer, rerender } = make("p");
      await answer(refused());
      if (isChanged) type("치과 예약");
      window.history.replaceState(null, "", "/grid/p?bit=b");
      rerender(view("p"));
      expect(field()).toBeNull();
      expect(createItem).toHaveBeenCalledTimes(isChanged ? 2 : 1);
      cleanup();
    }
  });

  it("is not sent again by the focus that the next page takes", async () => {
    const { answer, rerender } = make("p");
    await answer(refused());
    enterGrid("p", "q");
    window.history.replaceState(null, "", "/grid/q");
    state.pathname = "/grid/q";
    rerender(view("q"));
    expect(cell(0, 0)).toHaveFocus();
    expect(createItem).toHaveBeenCalledOnce();
  });

  it("does not come back once the address has changed", async () => {
    const { answer } = make("p");
    window.history.replaceState(null, "", "/calendar");
    await answer(refused());
    expect(field()).toBeNull();
  });

  it("waits for the press in progress, whose click does not send it again", async () => {
    render(view());
    let answer: (outcome: Outcome) => void = () => {};
    createItem.mockReturnValueOnce(new Promise((resolve) => (answer = resolve)));
    press(cell(5, 1));
    type("a");
    down(cell(8, 3));
    await act(async () => answer(refused()));
    await act(() => new Promise((resolve) => setTimeout(resolve, 150)));
    expect(field()).toBeNull();
    fireEvent.pointerUp(cell(8, 3));
    fireEvent.click(cell(8, 3), { detail: 1 });
    await act(() => new Promise((resolve) => setTimeout(resolve, 150)));
    expect(input()).toHaveValue("a");
    expect(createItem).toHaveBeenCalledOnce();
  });

  it("goes again when a card turns out to be in its cell, unless the text has changed", async () => {
    for (const isChanged of [false, true]) {
      const { answer, rerender } = make("p");
      await answer(refused());
      if (isChanged) type("치과 예약");
      state.bits = [bit({ id: "other", x: 5, y: 1 })];
      rerender(view("p"));
      expect(field() !== null).toBe(isChanged);
      cleanup();
      state.bits = [];
    }
    expect(createItem).toHaveBeenCalledTimes(2);
  });
});
