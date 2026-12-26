import "@testing-library/jest-dom/vitest";
import { cleanup, render } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { baseEntities } from "@/lib/db/boundary-cases";
import type { DropAnswer } from "@/lib/utils/drop-answer";
import { useLocaleStore } from "@/stores/locale-store";
import { GridView } from "./grid-view";

// What the Grid shows for each answer of a drag (SPEC Grid cards, Moving a card).

const live = { parentId: "p", deletedAt: null, archivedAt: null };
const project = { ...baseEntities.node, ...live, id: "n", title: "디자인", x: 2, y: 1, systemRole: null };
const wide = { ...baseEntities.bit, ...live, id: "wide", title: "넓은 할 일", x: 9, y: 0 };
const other = { ...baseEntities.bit, ...live, id: "other", title: "다른 할 일", x: 13, y: 2 };

const dnd = vi.hoisted(() => ({ value: { active: null, over: null, activatorEvent: null } as Record<string, unknown> }));
const answer = vi.hoisted(() => ({ value: null as unknown }));

vi.stubGlobal("ResizeObserver", class { observe() {} unobserve() {} disconnect() {} });
vi.mock("@dnd-kit/core", async (importOriginal) => ({ ...(await importOriginal<object>()), useDndContext: () => dnd.value }));
vi.mock("@/hooks/use-drop-answer", () => ({ useDropAnswer: () => answer.value }));
vi.mock("next/navigation", () => ({ usePathname: () => "/grid/p", useSearchParams: () => new URLSearchParams(), useRouter: () => ({ push: vi.fn() }) }));
vi.mock("@/hooks/use-card-counts", () => ({
  useCardCounts: () => ({ nodes: new Map(), steps: new Map([["wide", { completed: 0, total: 0 }], ["other", { completed: 1, total: 3 }]]), isFailed: false }),
}));
vi.mock("@/hooks/use-aging-inputs", () => ({ useAgingInputs: () => new Map() }));
vi.mock("@/hooks/use-grid-data", () => ({ useGridData: () => ({ nodes: [project], bits: [wide, other], isLoading: false }) }));
// A cell of 100px: `wide` needs four cells, `other` two.
vi.mock("@/hooks/use-card-spans", () => ({
  useCardSpans: () => ({ cellWidth: 100, needs: new Map([["wide", { one: 350, wide: 350 }], ["other", { one: 150, wide: 150 }]]) }),
}));

afterEach(cleanup);

function drag(id: string, what: DropAnswer | null, by: "pointer" | "key" = "pointer") {
  useLocaleStore.setState({ language: "ko" });
  dnd.value = { active: { id: `draggable-${id}`, data: { current: { id } } }, over: null, activatorEvent: new Event(by === "key" ? "keydown" : "mousedown") };
  answer.value = what;
  const { container } = render(<GridView level={1} parentId="p" />);
  const place = (part: string) => {
    const element = container.querySelector<HTMLElement>(`[data-slot="drag-place"] > [data-part="${part}"]`);
    if (!element) return null;
    const { left, top } = element.parentElement!.style;
    return { x: Math.round((parseFloat(left) * 18) / 100), y: Math.round((parseFloat(top) * 9) / 100), cells: Number(element.dataset.cells), kind: element.dataset.kind };
  };
  return {
    container,
    place,
    word: container.querySelector('[data-part="drop-word"]')?.textContent ?? null,
    keys: container.querySelector('[data-slot="drag-keys"]')?.textContent ?? null,
  };
}

describe("the signals of a drag", () => {
  it("shows where the card came from and the empty cell that takes it, as wide as the card will be there", () => {
    const { place, word, keys } = drag("wide", { kind: "move", cell: { x: 9, y: 3 } });
    expect(place("origin")).toEqual({ x: 9, y: 0, cells: 4, kind: "bit" });
    expect(place("drop")).toEqual({ x: 9, y: 3, cells: 4, kind: "bit" });
    expect([word, keys]).toEqual([null, null]);
  });

  it.each([6, 7, 8])("counts the card's own old cell as free: from column 9 to %i", (x) => {
    expect(drag("wide", { kind: "move", cell: { x, y: 0 } }).place("drop")).toMatchObject({ x, cells: 4 });
  });

  it("stops the place before another card and at the edge", () => {
    expect(drag("wide", { kind: "move", cell: { x: 11, y: 2 } }).place("drop")).toMatchObject({ cells: 2 });
    cleanup();
    expect(drag("wide", { kind: "move", cell: { x: 16, y: 4 } }).place("drop")).toMatchObject({ cells: 2 });
  });

  it("lies over a wide task that only covers the cell, and under the cards elsewhere", () => {
    const layer = (cell: { x: number; y: number }) => {
      cleanup();
      return drag("n", { kind: "move", cell }).container.querySelector('[data-part="drop"]')?.closest('[data-slot^="drag-"]:not([data-slot="drag-place"])')?.getAttribute("data-slot");
    };
    expect(layer({ x: 11, y: 0 })).toBe("drag-notes");
    expect(layer({ x: 13, y: 0 })).toBe("drag-places");
  });

  it("makes the origin the place when the card is back over it", () => {
    const { place } = drag("n", { kind: "origin", cell: { x: 2, y: 1 } });
    expect(place("drop")).toEqual({ x: 2, y: 1, cells: 1, kind: "node" });
    expect(place("origin")).toBeNull();
  });

  it("lights a project that takes the card, in the shape of the project, and says so", () => {
    const { place, word } = drag("other", { kind: "into", into: { id: "n", title: "디자인" }, cell: { x: 2, y: 1 } });
    expect(place("drop")).toEqual({ x: 2, y: 1, cells: 1, kind: "node" });
    expect(word).toBe("안으로 옮기기");
  });

  it.each([
    ["a project that cannot take it", { kind: "refused", reason: "full", into: { id: "n", title: "디자인" }, cell: { x: 2, y: 1 } }],
    ["a segment of the path", { kind: "into", into: { id: "up", title: "위" }, cell: null }],
    ["nothing", { kind: "none" }],
  ] as const)("shows only the origin over %s", (_, what) => {
    const { place, word } = drag("other", what);
    expect([place("origin")?.x, place("drop"), place("no-drop"), word]).toEqual([13, null, null, null]);
  });

  it("fades and hatches the task that takes nothing, that one alone", () => {
    const { container, place, word } = drag("n", { kind: "taken", cell: { x: 13, y: 2 }, by: { id: "other", title: "다른 할 일" } });
    expect(place("no-drop")).toEqual({ x: 13, y: 2, cells: 2, kind: "bit" });
    expect(place("drop")).toBeNull();
    expect(word).toBe("할 일이 있는 칸이에요");
    expect([...container.querySelectorAll("[data-refusing][data-slot=task-place]")].map((card) => card.closest("[data-grid-cell]")?.getAttribute("data-grid-cell"))).toEqual(["13,2"]);
  });

  it("names the keys only by key, over a project that refuses too", () => {
    expect(drag("n", { kind: "move", cell: { x: 3, y: 1 } }, "key").keys).toBe("←↑↓→옮기기·Space놓기·Esc취소");
    cleanup();
    expect(drag("other", { kind: "refused", reason: "deep", into: { id: "n", title: "디자인" }, cell: { x: 2, y: 1 } }, "key").keys).not.toBeNull();
  });

  it("shows nothing without a drag", () => {
    dnd.value = { active: null, over: null, activatorEvent: null };
    answer.value = null;
    const { container } = render(<GridView level={1} parentId="p" />);
    expect(container.querySelector('[data-slot^="drag-"]')).toBeNull();
  });
});
