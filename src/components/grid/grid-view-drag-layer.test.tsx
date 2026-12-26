import "@testing-library/jest-dom/vitest";
import { cleanup, render } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { getGridBreadcrumbDropId, getGridCellDropId } from "@/lib/grid-dnd";
import { GridView } from "./grid-view";

const dndContext = vi.hoisted(() => ({
  value: { active: null, over: null } as { active: unknown; over: { id: string; data?: { current: unknown } } | null },
}));

// The Grid hears of its size; jsdom has no layout.
vi.stubGlobal("ResizeObserver", class { observe() {} unobserve() {} disconnect() {} });
vi.mock("@dnd-kit/core", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@dnd-kit/core")>()),
  useDndContext: () => dndContext.value,
}));

const answer = vi.hoisted(() => ({ value: null as { kind: string } | null }));
vi.mock("@/hooks/use-drop-answer", () => ({ useDropAnswer: () => answer.value }));

vi.mock("next/navigation", () => ({
  usePathname: () => "/grid/parent-node", useSearchParams: () => new URLSearchParams(window.location.search),
  useRouter: () => ({ push: vi.fn() }),
}));

vi.mock("@/hooks/use-card-counts", async () => {
  const { readCounts } = await import("@/hooks/card-counts-test-utils");
  return { useCardCounts: () => readCounts };
});
vi.mock("@/hooks/use-aging-inputs", () => ({
  useAgingInputs: vi.fn(() => new Map()),
}));

vi.mock("@/hooks/use-grid-data", () => ({
  useGridData: () => ({ nodes: [], bits: [], isLoading: false }),
}));

afterEach(() => {
  cleanup();
  dndContext.value = { active: null, over: null };
  answer.value = null;
});

function renderGrid() {
  return render(<GridView level={1} parentId="parent-node" />).container.querySelector("[data-grid-host]") as HTMLElement;
}

describe("GridView drag layer", () => {
  it("marks the grid while the dragged item is over a breadcrumb segment that takes it, and only then", () => {
    const active = { id: "draggable-n1" };
    const segment = { id: getGridBreadcrumbDropId("some-node") };
    const isMarked = (over: { id: string } | null, kind: string | null) => {
      cleanup();
      dndContext.value = { active, over };
      answer.value = kind === null ? null : { kind };
      return renderGrid().hasAttribute("data-over-breadcrumb");
    };
    expect(isMarked(segment, "into")).toBe(true);
    expect(isMarked({ id: getGridBreadcrumbDropId(null) }, "into")).toBe(true);
    // A task over Home, a full project.
    expect(isMarked({ id: getGridBreadcrumbDropId(null) }, "none")).toBe(false);
    expect(isMarked(segment, "refused")).toBe(false);
    // A project on the Grid itself.
    expect(isMarked({ id: getGridCellDropId("parent-node", 1, 1) }, "into")).toBe(false);
    expect(isMarked(null, "none")).toBe(false);
    expect(isMarked(null, null)).toBe(false);
  });
});
