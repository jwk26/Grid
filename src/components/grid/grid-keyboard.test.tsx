import "@testing-library/jest-dom/vitest";
import { DndContext } from "@dnd-kit/core";
import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { RedrawnScreen } from "@/components/layout/redrawn-screen";
import { promoteBit } from "@/hooks/use-promote-bit";
import { takeWindowFocus } from "@/lib/bit-window-focus";
import { useGridFocusStore } from "@/stores/grid-focus-store";
import { useLocaleStore } from "@/stores/locale-store";
import { useQuickCaptureStore } from "@/stores/quick-capture-store";
import type { Bit, Node } from "@/types";
import { GridView } from "./grid-view";

const push = vi.fn();
const store = vi.hoisted(() => ({ promoteBitToNode: vi.fn() }));
const grid = vi.hoisted(() => ({ nodes: [] as unknown[], bits: [] as unknown[] }));
vi.mock("next/navigation", () => ({ usePathname: () => "/grid/p", useRouter: () => ({ push }) }));
vi.mock("@/lib/db/datastore", () => ({ getDataStore: () => Promise.resolve(store) }));
vi.mock("@/hooks/use-aging-inputs", () => ({ useAgingInputs: () => new Map() }));
vi.mock("@/hooks/use-grid-data", () => ({ useGridData: () => ({ ...grid, isLoading: false }) }));

const base = {
  icon: "Folder", deadline: null, deadlineAllDay: false, mtime: 0, createdAt: 0, deletedAt: null, archivedAt: null, version: 1, pastDeadlineDismissed: false,
};
const node = (over: Partial<Node>): Node =>
  ({ ...base, id: "n", title: "Node", color: "hsl(0, 0%, 0%)", parentId: "p", level: 1, x: 0, y: 0, systemRole: null, hiddenFromGrid: false, favoriteOrder: null, ...over }) as Node;
const bit = (over: Partial<Bit>): Bit =>
  ({ ...base, id: "b", title: "Bit", description: "", priority: null, status: "active", parentId: "p", x: 0, y: 0, ...over }) as Bit;

const onDelete = vi.fn();
const view = (parentId: string | null = "p") => (
  <>
    <button type="button">before</button>
    <DndContext>
      <GridView level={1} onDelete={onDelete} parentId={parentId} />
    </DndContext>
    <button type="button">after</button>
  </>
);
const put = (items: { nodes?: Node[]; bits?: Bit[] }) => Object.assign(grid, { nodes: [], bits: [], ...items });
const cell = (x: number, y: number) => document.querySelector<HTMLElement>(`[data-grid-cell="${x},${y}"]`)!;
const stop = (id: string) => document.querySelector<HTMLElement>(`[data-grid-stop="${id}"]`)!;
const stops = () => [...document.querySelectorAll('[role="grid"] [tabindex="0"], [role="grid"] :is(button, a, input):not([tabindex])')];
const press = (key: string, init = {}) => fireEvent.keyDown(document.activeElement!, { key, code: key === " " ? "Space" : key, ...init });
const focusCell = (x: number, y: number) => act(() => (cell(x, y).querySelector<HTMLElement>("[data-grid-stop]") ?? cell(x, y)).focus());

// jsdom never matches `:focus-visible`; here the focus shows unless a test hides it.
let shown = true;
const matches = Element.prototype.matches;
beforeEach(() => {
  shown = true;
  Element.prototype.matches = function (selector: string) {
    return selector === ":focus-visible" ? shown && document.activeElement === this : matches.call(this, selector);
  };
  useGridFocusStore.setState({ cells: {} });
  useLocaleStore.setState({ language: "ko" });
  put({});
});
afterEach(() => {
  cleanup();
  Element.prototype.matches = matches;
  useQuickCaptureStore.setState({ activeOverlay: null });
  window.history.replaceState(null, "", "/");
  takeWindowFocus(null);
  vi.clearAllMocks();
});

describe("one Tab stop", () => {
  it("is the top-left cell first, with every control inside a card out of the Tab order", () => {
    put({ nodes: [node({ id: "n1", x: 2 })], bits: [bit({ id: "b1", x: 4, deadline: 1 })] });
    render(view());
    expect(stops()).toEqual([cell(0, 0)]);
    expect(screen.getByRole("button", { name: "Mark as done" })).toHaveAttribute("tabindex", "-1");
    expect(screen.getAllByRole("button", { name: /^Menu for/ }).every((more) => more.tabIndex === -1)).toBe(true);
  });

  it("is the card when the cell holds one, over the drag library's own tabIndex", () => {
    put({ nodes: [node({ id: "n1", x: 1 })], bits: [bit({ id: "b1", x: 2 })] });
    render(view());
    focusCell(1, 0);
    expect(stops()).toEqual([stop("n1")]);
    press("ArrowRight");
    expect(stop("b1")).toHaveFocus();
    expect(stops()).toEqual([stop("b1")]);
  });

  it("remembers the cell of each page, also after the page was left", () => {
    const { rerender, unmount } = render(view());
    focusCell(3, 2);
    rerender(view("q"));
    expect(stops()).toEqual([cell(0, 0)]);
    unmount();
    render(view());
    expect(stops()).toEqual([cell(3, 2)]);
  });

  it("names a card by its title and an empty cell by its place, in the screen language", () => {
    put({ nodes: [node({ id: "n1", title: "디자인" })], bits: [bit({ id: "b1", title: "보고서", x: 1, priority: "high", deadline: 1 })] });
    const { unmount } = render(view());
    expect(stop("n1")).toHaveAccessibleName("디자인");
    expect(stop("b1")).toHaveAccessibleName("보고서");
    expect(cell(3, 2)).toHaveAccessibleName("Empty cell, row 3, column 4");
    expect(screen.getAllByRole("row")).toHaveLength(9);
    expect(screen.getAllByRole("gridcell")).toHaveLength(162);
    unmount();
    render(<RedrawnScreen>{view()}</RedrawnScreen>);
    expect(cell(3, 2)).toHaveAccessibleName("빈 칸, 3행 4열");
  });
});

describe("keys", () => {
  it("moves over empty cells and cards and stays at an edge", () => {
    put({ nodes: [node({ id: "n1", x: 1, y: 1 })] });
    render(view());
    focusCell(0, 0);
    press("ArrowUp");
    press("ArrowLeft");
    expect(cell(0, 0)).toHaveFocus();
    press("ArrowDown");
    press("ArrowRight");
    expect(stop("n1")).toHaveFocus();
    press("ArrowRight");
    expect(cell(2, 1)).toHaveFocus();
  });

  it("opens with Enter once for a held key, and takes the focus along", () => {
    put({ nodes: [node({ id: "n1" })], bits: [bit({ id: "b1", x: 1 })] });
    render(view());
    focusCell(0, 0);
    press("Enter");
    press("Enter", { repeat: true });
    expect(push.mock.calls).toEqual([["/grid/n1"]]);
    // Its repeats reach nothing in what has opened and taken the focus.
    act(() => screen.getByRole("button", { name: "after" }).focus());
    expect(press("Enter", { repeat: true })).toBe(false);
    act(() => stop("n1").focus());
    fireEvent.keyUp(window, { key: "Enter" });
    press("ArrowRight");
    press("Enter");
    expect(push).toHaveBeenLastCalledWith("/grid/p?bit=b1");
    expect(takeWindowFocus("b1")).toEqual({ bitId: "b1", at: "window", opener: stop("b1") });
  });

  it("moves to Trash with Delete and Backspace, once for a held key", () => {
    put({ nodes: [node({ id: "n1" })], bits: [bit({ id: "b1", x: 1 })] });
    render(view());
    focusCell(0, 0);
    press("Delete");
    press("Delete", { repeat: true });
    press("ArrowRight");
    press("Backspace");
    press("ArrowRight");
    press("Delete");
    expect(onDelete.mock.calls).toEqual([[{ id: "n1", type: "node" }], [{ id: "b1", type: "bit" }]]);
  });

  it("does not move to Trash a card whose focus does not show", () => {
    put({ bits: [bit({ id: "b1" })] });
    render(view());
    shown = false;
    focusCell(0, 0);
    // The browser shows the focus with the first key, before the key is heard.
    shown = true;
    press("Backspace");
    expect(onDelete).not.toHaveBeenCalled();
    press("Backspace");
    expect(onDelete).toHaveBeenCalledOnce();
  });

  it("leaves a card alone whose promotion waits, but for Enter", async () => {
    put({ bits: [bit({ id: "b1" })] });
    let answer!: () => void;
    store.promoteBitToNode.mockReturnValue(new Promise<void>((resolve) => (answer = resolve)));
    render(view());
    focusCell(0, 0);
    let promoted!: Promise<boolean>;
    await act(async () => void (promoted = promoteBit({ id: "b1", title: "Bit" })));
    press("Delete");
    press(" ");
    expect(onDelete).not.toHaveBeenCalled();
    expect(push).not.toHaveBeenCalled();
    press("Enter");
    expect(push).toHaveBeenCalledWith("/grid/p?bit=b1");
    await act(async () => {
      answer();
      await promoted;
    });
  });

  it.each([{ ctrlKey: true }, { metaKey: true }, { altKey: true }, { shiftKey: true }])("ignores a key with a modifier: %o", (modifier) => {
    put({ bits: [bit({ id: "b1" })] });
    render(view());
    focusCell(0, 0);
    for (const key of ["ArrowRight", "Enter", "Delete", "Backspace", " "]) press(key, modifier);
    expect(stop("b1")).toHaveFocus();
    expect(onDelete).not.toHaveBeenCalled();
    expect(push).not.toHaveBeenCalled();
    expect(stop("b1")).not.toHaveAttribute("data-drag-active");
  });

  it.each([
    ["the palette", () => useQuickCaptureStore.setState({ activeOverlay: "palette" })],
    ["a Bit's task window, which does not hold the focus", () => window.history.replaceState(null, "", "?bit=b1")],
  ])("does nothing while a layer is open over the Grid: %s", (_layer, open) => {
    put({ bits: [bit({ id: "b1" })] });
    render(view());
    focusCell(0, 0);
    act(open);
    for (const key of ["ArrowRight", "Enter", "Delete", " "]) press(key);
    expect(stop("b1")).toHaveFocus();
    expect(stop("b1")).not.toHaveAttribute("data-drag-active");
    expect(onDelete).not.toHaveBeenCalled();
    expect(push).not.toHaveBeenCalled();
  });

  it("lifts a card with Space and not with Enter, and stands aside while it is lifted", async () => {
    put({ bits: [bit({ id: "b1" })] });
    render(view());
    focusCell(0, 0);
    press("Enter");
    expect(stop("b1")).not.toHaveAttribute("data-drag-active");
    push.mockClear();
    fireEvent.keyUp(window, { key: "Enter" });
    press(" ");
    await waitFor(() => expect(stop("b1")).toHaveAttribute("data-drag-active", "true"));
    press("ArrowRight");
    press("Delete");
    expect(stop("b1")).toHaveFocus();
    expect(onDelete).not.toHaveBeenCalled();
    press("Escape");
    await waitFor(() => expect(stop("b1")).not.toHaveAttribute("data-drag-active"));
    expect(stop("b1")).toHaveFocus();
    expect(push).not.toHaveBeenCalled();
  });

  it("moves from the … of a card, whose own arrow would open the menu", () => {
    put({ bits: [bit({ id: "b1" })] });
    render(view());
    act(() => screen.getByRole("button", { name: "Menu for 'Bit'" }).focus());
    press("Delete");
    expect(onDelete).not.toHaveBeenCalled();
    press("ArrowDown");
    expect(cell(0, 1)).toHaveFocus();
    expect(screen.queryByRole("menu")).toBeNull();
  });
});

describe("the focus stays with the cell", () => {
  it("goes from a leaving card to its cell, and from the cell to the card that comes back", async () => {
    put({ bits: [bit({ id: "b1", x: 3 })] });
    const { rerender } = render(view());
    focusCell(3, 0);
    const leaving = stop("b1");
    put({});
    rerender(view());
    expect(cell(3, 0)).toHaveFocus();
    expect(stops()).toEqual([cell(3, 0)]);
    // A menu that closes later gives the focus to the card, which is still fading out.
    expect(leaving).toBeInTheDocument();
    act(() => leaving.focus());
    expect(cell(3, 0)).toHaveFocus();
    put({ bits: [bit({ id: "b1", x: 3 })] });
    rerender(view());
    await waitFor(() => expect(stop("b1")).toHaveFocus());
  });

  it("goes to the Node that a Bit became", () => {
    put({ bits: [bit({ id: "b1" })] });
    const { rerender } = render(view());
    focusCell(0, 0);
    put({ nodes: [node({ id: "n1" })] });
    rerender(view());
    expect(stop("n1")).toHaveFocus();
  });

  it("stays on the cell when its card moves by itself", () => {
    put({ bits: [bit({ id: "b1" })] });
    const { rerender } = render(view());
    focusCell(0, 0);
    put({ bits: [bit({ id: "b1", x: 5 })] });
    rerender(view());
    expect(cell(0, 0)).toHaveFocus();
  });

  it("never pulls the focus out of another place", () => {
    put({ bits: [bit({ id: "b1" })] });
    const { rerender } = render(view());
    focusCell(0, 0);
    act(() => screen.getByRole("button", { name: "after" }).focus());
    put({});
    rerender(view());
    expect(screen.getByRole("button", { name: "after" })).toHaveFocus();
  });

  it("passes a press on a Node's inner button to its stop", () => {
    put({ nodes: [node({ id: "n1", x: 2 })] });
    render(view());
    act(() => stop("n1").querySelector<HTMLElement>("[data-triage-role=explorer-card-node]")!.focus());
    expect(stop("n1")).toHaveFocus();
    expect(stops()).toEqual([stop("n1")]);
  });

  describe("after a drop", () => {
    async function drop(items: { nodes?: Node[]; bits?: Bit[] }) {
      put(items);
      const { rerender } = render(view());
      focusCell(0, 0);
      press(" ");
      await waitFor(() => expect(stop("d")).toHaveAttribute("data-drag-active", "true"));
      await act(async () => void (await new Promise((resolve) => setTimeout(resolve, 5))));
      fireEvent.keyUp(window, { key: " " });
      press(" ");
      await waitFor(() => expect(document.querySelector("[data-drag-active]")).toBeNull());
      return (next: { nodes?: Node[]; bits?: Bit[] }) => {
        put(next);
        rerender(view());
      };
    }

    it("follows the card, and back when the move is refused", async () => {
      const show = await drop({ bits: [bit({ id: "d" })] });
      show({ bits: [bit({ id: "d", x: 4 })] });
      expect(cell(4, 0)).toContainElement(document.activeElement as HTMLElement);
      show({ bits: [bit({ id: "d" })] });
      await waitFor(() => expect(cell(0, 0)).toContainElement(document.activeElement as HTMLElement));
      expect(document.activeElement).toHaveAttribute("data-grid-stop", "d");
    });

    it("is on the cell it came from while a card already there hides it", async () => {
      const other = bit({ id: "o", x: 4 });
      const show = await drop({ nodes: [node({ id: "d" })], bits: [other] });
      show({ nodes: [node({ id: "d", x: 4 })], bits: [other] });
      expect(cell(0, 0)).toHaveFocus();
      show({ nodes: [node({ id: "d" })], bits: [other] });
      await waitFor(() => expect(stop("d")).toHaveFocus());
    });

    it("follows no longer once a key was pressed", async () => {
      const show = await drop({ bits: [bit({ id: "d" })] });
      show({ bits: [bit({ id: "d", x: 4 })] });
      press("Delete");
      show({});
      expect(cell(4, 0)).toHaveFocus();
    });
  });
});

it("puts the focus on the Grid of a Node opened with Enter, and on no Grid opened otherwise", () => {
  put({ nodes: [node({ id: "n1" })] });
  const { rerender } = render(view());
  focusCell(0, 0);
  press("Enter");
  put({});
  rerender(view("n1"));
  expect(cell(0, 0)).toHaveFocus();
  act(() => (document.activeElement as HTMLElement).blur());
  rerender(view("q"));
  expect(document.body).toHaveFocus();
});
