import "@testing-library/jest-dom/vitest";
import { DndContext } from "@dnd-kit/core";
import { act, cleanup, configure, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { useGridFocusStore } from "@/stores/grid-focus-store";
import { useLocaleStore } from "@/stores/locale-store";
import { baseEntities } from "@/lib/db/boundary-cases";
import type { Bit } from "@/types";
import { GridView } from "./grid-view";

const grid = vi.hoisted(() => ({ nodes: [] as unknown[], bits: [] as unknown[] }));
// The Grid hears of its size; jsdom has no layout.
vi.stubGlobal("ResizeObserver", class { observe() {} unobserve() {} disconnect() {} });
vi.mock("next/navigation", () => ({ usePathname: () => "/grid/p", useSearchParams: () => new URLSearchParams(window.location.search), useRouter: () => ({ push: vi.fn() }) }));
vi.mock("@/lib/db/datastore", () => ({ getDataStore: () => Promise.resolve({}) }));
vi.mock("@/hooks/use-card-counts", async () => {
  const { readCounts } = await import("@/hooks/card-counts-test-utils");
  return { useCardCounts: () => readCounts };
});
vi.mock("@/hooks/use-aging-inputs", () => ({ useAgingInputs: () => new Map() }));
vi.mock("@/hooks/use-grid-data", () => ({ useGridData: () => ({ ...grid, isLoading: false }) }));

const bit = { ...baseEntities.bit, id: "b1", title: "Arrived", parentId: "p", x: 3, y: 2, deletedAt: null } as Bit;
const onAddAtCell = vi.fn();
// Each test draws the 162 cells, which takes long with the whole suite beside it.
vi.setConfig({ testTimeout: 20_000 });
configure({ asyncUtilTimeout: 4_000 });
const view = (parentId: string | null = "p", level = 1) => (
  <DndContext>
    <GridView level={level} onAddAtCell={onAddAtCell} parentId={parentId} />
  </DndContext>
);
const cell = (x = 3, y = 2) => document.querySelector<HTMLElement>(`[data-grid-cell="${x},${y}"]`)!;
const rows = () => screen.queryAllByRole("menuitem").map((row) => row.textContent);
const focus = (target = cell()) => act(() => target.focus());
const key = (key: string, init = {}) => fireEvent.keyDown(document.activeElement!, { key, ...init });
const rightClick = () => {
  fireEvent.pointerDown(cell(), { button: 2, pointerType: "mouse" });
  fireEvent.contextMenu(cell(), { clientX: 200, clientY: 100 });
};
const byKey = () => {
  focus();
  key("ContextMenu");
};

beforeEach(() => {
  Object.assign(grid, { nodes: [], bits: [] });
  useGridFocusStore.setState({ cells: {} });
  useLocaleStore.setState({ language: "ko" });
});
afterEach(async () => {
  cleanup();
  // The key that opened a menu is let go: until then the browser's own menu is refused.
  fireEvent.keyUp(window);
  await new Promise((done) => setTimeout(done));
  vi.clearAllMocks();
});

describe("an empty cell's menu", () => {
  it.each([
    ["Home", null, 0, ["여기에 새 프로젝트"]],
    ["a level 0 Node's Grid", "p", 1, ["여기에 새 프로젝트", "여기에 새 할 일"]],
    ["a level 1 Node's Grid", "p", 2, ["여기에 새 프로젝트", "여기에 새 할 일"]],
    ["a level 2 Node's Grid", "p", 3, ["여기에 새 할 일"]],
  ])("on %s", (_place, parentId, level, expected) => {
    render(view(parentId, level));
    rightClick();
    expect(rows()).toEqual(expected);
  });

  it("follows the device language, on a screen that is still English", () => {
    useLocaleStore.setState({ language: "en" });
    render(view());
    rightClick();
    expect(rows()).toEqual(["New project here", "New task here"]);
  });

  it.each([
    ["the context-menu key", "ContextMenu", {}],
    ["Shift+F10", "F10", { shiftKey: true }],
    ["Ctrl+Enter", "Enter", { ctrlKey: true }],
  ])("opens by %s, named by the cell's place, with the focus on the first row, once for a held key", (_name, name, init) => {
    render(view());
    focus();
    key(name, { ...init, repeat: true });
    expect(screen.queryByRole("menu")).not.toBeInTheDocument();
    key(name, init);
    expect(screen.getAllByRole("menuitem")[0]).toHaveFocus();
    expect(screen.getByRole("menu", { name: "빈 칸, 3행 4열" })).toBeInTheDocument();
    expect(cell()).toHaveAttribute("data-menu-open");
  });

  it("opens for a contextmenu that no pointer made, with the focus on the first row though Radix heard the pointer last", () => {
    render(view());
    focus();
    key("a");
    fireEvent.pointerMove(document.body);
    fireEvent.contextMenu(cell());
    expect(screen.getAllByRole("menuitem")[0]).toHaveFocus();
    expect(screen.getByRole("menu", { name: "빈 칸, 3행 4열" })).toBeInTheDocument();
  });

  it("does not open by Space, Delete or Backspace", () => {
    render(view());
    focus();
    for (const name of [" ", "Delete", "Backspace"]) key(name);
    expect(screen.queryByRole("menu")).not.toBeInTheDocument();
  });

  describe.each([["pointer", rightClick], ["key", byKey]])("opened by %s", (_way, open) => {
    it("shows the open cell only while it is open, and gives the focus back", async () => {
      render(view());
      open();
      expect(cell()).toHaveAttribute("data-menu-open");
      expect(cell().querySelector('[data-slot="cell-focus-mark"]')).toBeInTheDocument();
      fireEvent.keyDown(screen.getByRole("menu"), { key: "Escape" });
      await waitFor(() => expect(cell()).toHaveFocus());
      expect(cell()).not.toHaveAttribute("data-menu-open");
      expect(onAddAtCell).not.toHaveBeenCalled();
    });

    it("starts the create of the row's kind for this cell, once it has closed", async () => {
      render(view());
      open();
      let then: unknown;
      onAddAtCell.mockImplementationOnce(() => (then = { menus: screen.queryAllByRole("menu").length, focus: document.activeElement }));
      fireEvent.click(screen.getByRole("menuitem", { name: "여기에 새 할 일" }));
      await waitFor(() => expect(onAddAtCell).toHaveBeenCalledExactlyOnceWith("bit", 3, 2));
      expect(then).toEqual({ menus: 0, focus: cell() });
      // A later menu closed without a row starts nothing.
      open();
      fireEvent.keyDown(screen.getByRole("menu"), { key: "Escape" });
      await waitFor(() => expect(cell()).toHaveFocus());
      expect(onAddAtCell).toHaveBeenCalledTimes(1);
    });

    it("stays when a card arrives in the cell, and still runs", async () => {
      const { rerender } = render(view());
      open();
      Object.assign(grid, { bits: [bit] });
      rerender(view());
      expect(rows()).toEqual(["여기에 새 프로젝트", "여기에 새 할 일"]);
      expect(cell()).not.toHaveAttribute("data-menu-open");
      fireEvent.click(screen.getByRole("menuitem", { name: "여기에 새 프로젝트" }));
      await waitFor(() => expect(onAddAtCell).toHaveBeenCalledWith("node", 3, 2));
      expect(document.querySelector('[data-grid-stop="b1"]')).toHaveFocus();
    });
  });

  it("of another cell closes this one and keeps the focus", async () => {
    render(view());
    rightClick();
    const other = cell(6, 6);
    fireEvent.pointerDown(other, { button: 2, pointerType: "mouse" });
    fireEvent.contextMenu(other);
    await act(() => new Promise((done) => setTimeout(done, 20)));
    expect(document.querySelectorAll("[data-menu-open]")).toHaveLength(1);
    expect(other).toHaveAttribute("data-menu-open");
    expect(screen.getByRole("menu")).toContainElement(document.activeElement as HTMLElement);
  });

  it("keeps the browser's menu off the space between the cells, where no menu of ours opens", () => {
    render(view());
    const between = document.querySelector<HTMLElement>("[data-grid-page]")!;
    fireEvent.pointerDown(between, { button: 2, pointerType: "mouse" });
    // `false`: the browser's own menu is refused.
    expect(fireEvent.contextMenu(between)).toBe(false);
    expect(screen.queryByRole("menu")).toBeNull();
  });

  it("leaves a card that is fading out its own", () => {
    Object.assign(grid, { bits: [bit] });
    const { rerender } = render(view());
    const card = document.querySelector<HTMLElement>('[data-grid-stop="b1"]')!;
    Object.assign(grid, { bits: [] });
    rerender(view());
    expect(card).toBeInTheDocument();
    fireEvent.pointerDown(card, { button: 2, pointerType: "mouse" });
    fireEvent.contextMenu(card);
    expect(screen.getAllByRole("menu")).toHaveLength(1);
    expect(rows()).not.toContain("여기에 새 할 일");
    fireEvent.keyDown(screen.getByRole("menu"), { key: "Escape" });
  });

  it.each([["pointer", rightClick], ["key", byKey]])("leaves the cell of another page alone when that is shown under it (%s)", async (_way, open) => {
    useGridFocusStore.setState({ cells: { q: { x: 10, y: 5 } } });
    const { rerender } = render(view());
    open();
    rerender(view("q"));
    await waitFor(() => expect(screen.queryByRole("menu")).not.toBeInTheDocument());
    await waitFor(() => expect(cell(10, 5)).toHaveFocus());
    expect(useGridFocusStore.getState().cells.q).toEqual({ x: 10, y: 5 });
    expect(onAddAtCell).not.toHaveBeenCalled();
  });

  it("is not the menu of a cell that holds a card", () => {
    Object.assign(grid, { bits: [bit] });
    render(view());
    fireEvent.pointerDown(cell(), { button: 2, pointerType: "mouse" });
    fireEvent.contextMenu(cell());
    expect(rows()).not.toContain("여기에 새 할 일");
  });

  it("opens by a long press, but not by one inside the menu that a key opened", () => {
    render(view());
    byKey();
    vi.useFakeTimers();
    fireEvent.pointerDown(screen.getAllByRole("menuitem")[0], { pointerType: "touch" });
    act(() => vi.advanceTimersByTime(800));
    expect(screen.getAllByRole("menu")).toHaveLength(1);
    // Nor is the click refused that runs the row when the finger is lifted.
    expect(fireEvent(screen.getAllByRole("menuitem")[0], new Event("touchend", { bubbles: true, cancelable: true }))).toBe(true);
    fireEvent.keyDown(screen.getByRole("menu"), { key: "Escape" });
    act(() => vi.advanceTimersByTime(50));
    expect(screen.queryByRole("menu")).not.toBeInTheDocument();
    fireEvent.pointerDown(cell(5, 5), { pointerType: "touch" });
    fireEvent.keyUp(window);
    act(() => vi.advanceTimersByTime(500));
    vi.useRealTimers();
    expect(cell(5, 5)).toHaveAttribute("data-menu-open");
  });
});
