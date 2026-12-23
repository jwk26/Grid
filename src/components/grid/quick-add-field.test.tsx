import "@testing-library/jest-dom/vitest";
import { DndContext } from "@dnd-kit/core";
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { isEscapeLayerOpen } from "@/hooks/use-escape-layers";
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
const state = vi.hoisted(() => ({ offline: false, pathname: "/", bits: [] as unknown[] }));
vi.mock("@/hooks/use-create-item", () => ({ useCreateItem: () => createItem }));
vi.mock("@/lib/feedback/create-refusal", () => toasts);
vi.mock("@/lib/feedback/offline-write", () => ({ reportOfflineWrite: toasts.reportOfflineWrite }));
vi.mock("@/lib/db/connection", () => ({ getConnectionMonitor: () => ({ isOffline: () => state.offline }) }));
vi.mock("next/navigation", () => ({
  usePathname: () => state.pathname,
  useRouter: () => ({ push: vi.fn() }),
  useSearchParams: () => new URLSearchParams(window.location.search),
}));
vi.mock("@/lib/db/datastore", () => ({ getDataStore: () => Promise.resolve({}) }));
vi.mock("@/hooks/use-aging-inputs", () => ({ useAgingInputs: () => new Map() }));
vi.mock("@/hooks/use-grid-data", () => ({ useGridData: () => ({ nodes: [], bits: state.bits, isLoading: false }) }));

const bit = (over: Partial<Bit>): Bit =>
  ({
    id: "b", title: "Bit", description: "", icon: "Folder", deadline: null, deadlineAllDay: false, priority: null, status: "active", parentId: "p",
    x: 0, y: 0, mtime: 0, createdAt: 0, deletedAt: null, archivedAt: null, version: 1, pastDeadlineDismissed: false, ...over,
  }) as Bit;

const view = (parentId: string | null = null) => (
  <>
    <button type="button">outside</button>
    <ol data-sonner-toaster="">
      <li>
        <button type="button">toast</button>
      </li>
    </ol>
    <DndContext>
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
  act(() => target.focus());
  fireEvent.pointerUp(target, init);
  fireEvent.click(target, { detail: 1 });
};
const type = (value: string) => fireEvent.change(input(), { target: { value } });
const openAt = (x: number, y: number, parentId: string | null = null) => {
  const result = render(view(parentId));
  press(cell(x, y));
  return result;
};

beforeEach(() => {
  createItem.mockReturnValue(new Promise(() => {}));
  useLocaleStore.setState({ language: "ko" });
  useGridFocusStore.setState({ cells: {} });
  Object.assign(state, { offline: false, pathname: "/", bits: [] });
});
afterEach(() => {
  cleanup();
  fireEvent.keyUp(window);
  useQuickCaptureStore.setState({ activeOverlay: null });
  useToastAnchorStore.setState({ dragActive: false });
  window.history.replaceState(null, "", "/");
  vi.clearAllMocks();
  vi.restoreAllMocks();
});

describe("opening the quick-add field", () => {
  it.each([
    [null, "ko", "프로젝트 이름"],
    [null, "en", "Project name"],
    ["p", "ko", "할 일 이름"],
    ["p", "en", "Task name"],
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
    render(view());
    for (const result of [{ outcome: "refused", error }, { outcome: "full" }, { outcome: "no-target" }] as Outcome[]) {
      createItem.mockResolvedValue(result);
      press(cell(5, 1));
      type("a");
      await act(async () => void pressEnter(input(), "plain"));
    }
    expect(toasts.reportCreateRefusal).toHaveBeenCalledExactlyOnceWith(error, "a");
    expect(toasts.showCreateFailed.mock.calls).toEqual([["a"], ["a"]]);
  });
});

describe("closing the field, which makes nothing", () => {
  afterEach(() => expect(createItem).not.toHaveBeenCalled());

  it("Esc gives the focus to the cell; one that ends a syllable does nothing", () => {
    openAt(5, 1);
    type("한");
    fireEvent.keyDown(input(), { key: "Escape", isComposing: true });
    expect(input()).toHaveValue("한");
    expect(fireEvent.keyDown(input(), { key: "Escape" })).toBe(false);
    expect(field()).toBeNull();
    expect(cell(5, 1)).toHaveFocus();
  });

  it("Tab closes it and goes on from the cell", () => {
    openAt(5, 1);
    type("a");
    expect(fireEvent.keyDown(input(), { key: "Tab" })).toBe(true);
    expect(field()).toBeNull();
    expect(cell(5, 1)).toHaveFocus();
  });

  it("Esc closes it from a toast and with the focus on nothing, and is no other layer's", () => {
    render(view());
    for (const leave of [() => screen.getByText("toast").focus(), () => input().blur()]) {
      press(cell(5, 1));
      expect(isEscapeLayerOpen()).toBe(true);
      act(leave);
      fireEvent.keyDown(document.activeElement!, { key: "Escape" });
      expect(field()).toBeNull();
      expect(cell(5, 1)).toHaveFocus();
      expect(isEscapeLayerOpen()).toBe(false);
    }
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

  it("a press on another empty cell only closes it", () => {
    openAt(5, 1);
    type("a");
    press(cell(8, 3));
    expect(field()).toBeNull();
    press(cell(8, 3));
    expect(input()).toHaveFocus();
  });

  it("a touch that moves no focus closes it too, and one inside or on a toast does not", () => {
    openAt(5, 1);
    down(input(), { pointerType: "touch" });
    down(screen.getByText("toast"));
    act(() => screen.getByText("toast").focus());
    expect(field()).not.toBeNull();
    down(screen.getByText("outside"), { pointerType: "touch" });
    act(() => {});
    expect(field()).toBeNull();
  });

  it("the focus on something else closes it and stays there; lost to nothing it does not", () => {
    openAt(5, 1);
    act(() => input().blur());
    expect(field()).not.toBeNull();
    act(() => screen.getByText("outside").focus());
    expect(field()).toBeNull();
    expect(screen.getByText("outside")).toHaveFocus();
  });

  it("another page or a task window in the address closes it, and it does not come back", () => {
    const { rerender } = openAt(5, 1, "p");
    window.history.replaceState(null, "", "/?bit=b");
    rerender(view("p"));
    expect(field()).toBeNull();
    window.history.replaceState(null, "", "/");
    rerender(view("p"));
    expect(field()).toBeNull();
    press(cell(5, 1));
    rerender(view("q"));
    expect(field()).toBeNull();
    rerender(view("p"));
    expect(field()).toBeNull();
  });

  it("goes with its Grid", () => {
    openAt(5, 1).unmount();
    expect(useQuickAddStore.getState().open).toBeNull();
  });
});
