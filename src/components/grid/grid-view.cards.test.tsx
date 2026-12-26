import "@testing-library/jest-dom/vitest";
import { act, cleanup, render, screen } from "@testing-library/react";
import { readFileSync } from "node:fs";
import path from "node:path";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { redraw } from "@/hooks/redraw-test-utils";
import { GRID_COLS } from "@/lib/constants";
import { baseEntities } from "@/lib/db/boundary-cases";
import { useLocaleStore } from "@/stores/locale-store";
import { forgetNew, markNew, useNewItemsStore } from "@/stores/new-items-store";
import type { Bit, Node } from "@/types";

// What the Grid gives its cards: their cells, their steps, NEW and the blink of the opening.

const data = vi.hoisted(() => ({ byParent: new Map<string | null, unknown>(), counts: {} as unknown }));
vi.mock("next/navigation", () => ({ usePathname: () => "/", useSearchParams: () => new URLSearchParams(), useRouter: () => ({ push: vi.fn() }) }));
vi.mock("@/hooks/use-aging-inputs", () => ({ useAgingInputs: () => new Map() }));
vi.mock("@/hooks/use-grid-data", async () => {
  const { useRedraw } = await import("@/hooks/redraw-test-utils");
  return { useGridData: (id: string | null) => (useRedraw(), data.byParent.get(id)) };
});
vi.mock("@/hooks/use-card-counts", async () => {
  const { useRedraw } = await import("@/hooks/redraw-test-utils");
  return { useCardCounts: () => (useRedraw(), data.counts) };
});

const { GridView } = await import("./grid-view");

const DAY = 86_400_000;
const bit = (id: string, x: number, over: Partial<Bit> = {}): Bit =>
  ({ ...baseEntities.bit, id, title: id, x, y: 0, parentId: "p", status: "active", deadline: null, priority: null, ...over });
const node = (id: string, over: Partial<Node> = {}): Node => ({ ...baseEntities.node, id, title: id, systemRole: null, deadline: null, ...over });
const show = (parentId: string | null, items: { nodes?: Node[]; bits?: Bit[] }) => {
  data.byParent.set(parentId, { nodes: [], bits: [], isLoading: false, ...items });
  const { bits = [] } = items;
  data.counts = { nodes: new Map(), steps: new Map(bits.map(({ id }) => [id, { completed: 1, total: id === "steps" ? 3 : 0 }])), isFailed: false };
};
const place = (title: string) => screen.getByText(title).closest<HTMLElement>('[data-slot="task-place"]')!;

// jsdom lays nothing out: a text is 10px a letter, a cell 100px, and the sizes around a text are 0.
let content: PropertyDescriptor | undefined;
beforeEach(() => {
  vi.stubGlobal("ResizeObserver", class { observe() {} unobserve() {} disconnect() {} });
  content = Object.getOwnPropertyDescriptor(Element.prototype, "clientWidth");
  Object.defineProperty(HTMLElement.prototype, "clientWidth", { configurable: true, get: () => 100 * GRID_COLS });
  Range.prototype.getBoundingClientRect = function (this: Range) {
    return { width: (this.toString().length ?? 0) * 10 } as DOMRect;
  };
  useLocaleStore.setState({ language: "ko" });
});
afterEach(() => {
  cleanup();
  forgetNew(Object.keys(useNewItemsStore.getState().items));
  Reflect.deleteProperty(HTMLElement.prototype, "clientWidth");
  if (content) Object.defineProperty(Element.prototype, "clientWidth", content);
  Reflect.deleteProperty(Range.prototype, "getBoundingClientRect");
  vi.unstubAllGlobals();
});

describe("the width of a task's card", () => {
  const LONG = "가".repeat(54);

  it("takes four cells, two before a card in the third, and four again once that one is away; one at the edge", () => {
    const long = bit("a", 5, { title: LONG });
    show("p", { bits: [long, bit("짧은 일", 0), bit("edge", GRID_COLS - 1, { title: `${LONG}!` })] });
    render(<GridView level={1} parentId="p" />);
    expect(place(LONG)).toHaveAttribute("data-cells", "4");
    expect(place("짧은 일")).toHaveAttribute("data-cells", "1");
    expect(place(`${LONG}!`)).toHaveAttribute("data-cells", "1");
    show("p", { bits: [long, bit("b", 7)] });
    redraw();
    expect(place(LONG)).toHaveAttribute("data-cells", "2");
    show("p", { bits: [long, bit("b", 7, { y: 3 })] });
    redraw();
    expect(place(LONG)).toHaveAttribute("data-cells", "4");
  });

  it("follows a new title, and a project in the way", () => {
    show("p", { bits: [bit("a", 5, { title: "가".repeat(15) })] });
    render(<GridView level={1} parentId="p" />);
    expect(place("가".repeat(15))).toHaveAttribute("data-cells", "2");
    show("p", { bits: [bit("a", 5, { title: LONG })], nodes: [node("n", { x: 8, parentId: "p", level: 1 })] });
    redraw();
    expect(place(LONG)).toHaveAttribute("data-cells", "3");
  });

  it("is counted from sizes in plain px, in every form", () => {
    const css = readFileSync(path.resolve(__dirname, "../../app/globals.css"), "utf8");
    const read = /--task-(?:margin|padding-left|padding-right|check-size|gap|mark-gap|one-margin|one-padding|one-gap|one-mark-gap):\s*([^;]+);/g;
    const values = [...css.matchAll(read)].map(([, value]) => value);
    expect(values.length).toBeGreaterThan(20);
    expect(values.filter((value) => !/^\d+(\.\d+)?px$/.test(value))).toEqual([]);
  });
});

it("gives a task its steps and an urgent one the blink of the opening", () => {
  show("p", { bits: [bit("steps", 0), bit("urgent", 5, { deadline: Date.now() + DAY }), bit("calm", 9)] });
  render(<GridView level={1} parentId="p" />);
  expect(place("steps")).toHaveTextContent("1/3");
  expect(place("calm").querySelector('[data-slot="task-steps"]')).toBeNull();
  expect(place("urgent").querySelector("[data-blink]")).not.toBeNull();
  expect(place("calm").querySelector("[data-blink]")).toBeNull();
});

it("marks what was made here NEW until its Grid is left, a project and a task alike", () => {
  const news = () => screen.queryAllByText("NEW").length;
  show(null, { nodes: [node("home", { parentId: null, level: 0 }), node("old", { parentId: null, level: 0, x: 1 })] });
  markNew("home", null);
  markNew("task", "p");
  const view = render(<GridView level={0} parentId={null} />);
  expect(news()).toBe(1);
  expect(screen.getByText("NEW").closest("[data-item-id]")).toHaveAttribute("data-item-id", "home");
  // Its own Grid has it too, when it is opened next.
  show("p", { bits: [bit("task", 3), bit("other", 9)] });
  view.rerender(<GridView level={1} parentId="p" />);
  expect(news()).toBe(1);
  expect(place("task")).toHaveTextContent("NEW");
  act(() => view.unmount());
  show(null, { nodes: [node("home", { parentId: null, level: 0 })] });
  const again = render(<GridView level={0} parentId={null} />);
  expect(news()).toBe(0);
  show("p", { bits: [bit("task", 3)] });
  again.rerender(<GridView level={1} parentId="p" />);
  expect(news()).toBe(0);
});
