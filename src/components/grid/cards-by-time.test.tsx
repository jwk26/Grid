import "@testing-library/jest-dom/vitest";
import { act, cleanup, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { redraw } from "@/hooks/redraw-test-utils";
import { baseEntities } from "@/lib/db/boundary-cases";
import { getAgingInputs } from "@/lib/utils/aging";
import type { Bit, Node } from "@/types";

// Time alone redraws the cards (SPEC Grid cards): each screen is drawn once, and only the clock moves.

const grids = vi.hoisted(() => ({ byParent: new Map<string | null, unknown>(), inputs: new Map() as unknown, reads: 0 }));
// The Grid hears of its size; jsdom has no layout.
vi.stubGlobal("ResizeObserver", class { observe() {} unobserve() {} disconnect() {} });
vi.mock("next/navigation", () => ({
  usePathname: () => "/grid/p", useSearchParams: () => new URLSearchParams(), useRouter: () => ({ push: vi.fn() }),
}));
vi.mock("@/hooks/use-grid-data", async () => {
  const { useRedraw } = await import("@/hooks/redraw-test-utils");
  return {
    useGridData: (id: string | null) => {
      useRedraw();
      return grids.byParent.get(id) ?? { nodes: [], bits: [], isLoading: false };
    },
  };
});
vi.mock("@/hooks/use-card-counts", async () => {
  const { readCounts } = await import("@/hooks/card-counts-test-utils");
  return { useCardCounts: () => readCounts };
});
vi.mock("@/hooks/use-aging-inputs", () => ({ useAgingInputs: () => grids.inputs }));
vi.mock("@/hooks/use-triage-departure", () => ({ useTriageDepartureContext: () => ({ requestDeparture: vi.fn() }) }));
vi.mock("@/hooks/use-explorer-remote-status", () => ({ useExplorerRemoteStatus: () => ({ status: "idle" }) }));
vi.mock("@/lib/db/datastore", () => {
  const read = () => {
    grids.reads += 1;
    return { subscribe: () => ({ unsubscribe: () => {} }) };
  };
  return { liveRead: read, getDataStore: () => new Promise(() => {}) };
});

const { GridView } = await import("./grid-view");
const { HierarchyExplorer } = await import("@/components/triage/hierarchy-explorer");
const { useTriageStore } = await import("@/stores/triage-store");

const DAY = 86_400_000;
const day = (n: number, hour = 0) => new Date(2026, 5, 10 + n, hour).getTime();
const NOW = day(0, 9);
const node = (over: Partial<Node>): Node => ({ ...baseEntities.node, systemRole: null, ...over });
const bit = (over: Partial<Bit>): Bit => ({ ...baseEntities.bit, priority: null, status: "active", parentId: "p", mtime: NOW, ...over });

// The project "waiting" is old, and fresh only while its one open task's deadline is ahead (Phase 55 mi-7).
const PROJECT = node({ id: "p", title: "프로젝트" });
const NODES = [node({ id: "waiting", title: "기다림", parentId: "p", level: 1, x: 1, mtime: NOW - 20 * DAY })];
const BITS = [
  bit({ id: "timed", title: "시각", x: 9, deadline: day(0, 15) }),
  bit({ id: "allday", title: "종일", x: 10, deadline: day(0), deadlineAllDay: true }),
  bit({ id: "four", title: "나흘", x: 11, deadline: day(4), deadlineAllDay: true }),
];
const INSIDE = [bit({ id: "inside", parentId: "waiting", mtime: NOW - 20 * DAY, deadline: day(0, 12) })];

beforeEach(() => {
  vi.useFakeTimers();
  vi.setSystemTime(NOW);
  grids.inputs = getAgingInputs([PROJECT, ...NODES], [...BITS, ...INSIDE]);
  grids.byParent = new Map<string | null, unknown>([
    [null, { nodes: [PROJECT], bits: [], isLoading: false }],
    ["p", { nodes: NODES, bits: BITS, isLoading: false }],
  ]);
});
afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

const until = (time: number) => act(() => void vi.advanceTimersByTime(time - Date.now()));
const card = (title: string) => screen.getByText(title).closest<HTMLElement>("[data-triage-role^=explorer-card-][role=button], button")!;
const state = (title: string) => card(title).dataset.cardState;
const urgency = (title: string) => card(title).querySelector<HTMLElement>("[data-part=due]")?.dataset.urgency;
const isFresh = (title: string) => !card(title).hasAttribute("data-aging");

it("redraws the cards of a Grid at a deadline's moment and at midnight, reading nothing again", () => {
  render(<GridView level={1} parentId="p" />);
  const reads = grids.reads;
  expect([state("시각"), state("종일"), urgency("나흘"), isFresh("기다림")]).toEqual(["active", "active", "near", true]);
  until(day(0, 12) + 1);
  expect(isFresh("기다림")).toBe(false);
  until(day(0, 15));
  expect(state("시각")).toBe("active");
  until(day(0, 15) + 1);
  expect([state("시각"), state("종일")]).toEqual(["overdue", "active"]);
  until(day(1));
  expect([state("종일"), urgency("나흘")]).toEqual(["overdue", "soon"]);
  expect(grids.reads).toBe(reads);
});

const mapOfIdeasPage = () => (
  <HierarchyExplorer
    activeDragItem={null}
    localPlacementResult={null}
    onPendingPlacementInvalidated={vi.fn()}
    onPointerGeometryChange={vi.fn()}
    overTargetId={null}
    pendingPlacementDropId={null}
    targetFeedback={null}
  />
);
const openMap = () => useTriageStore.setState({ explorerPathIds: ["p"], explorerOpenColumnIds: ["home", "p"] });

it("redraws the map's cards on the Ideas page the same way", () => {
  openMap();
  render(mapOfIdeasPage());
  const reads = grids.reads;
  expect([state("시각"), state("종일"), isFresh("기다림")]).toEqual(["active", "active", true]);
  until(day(0, 12) + 1);
  expect(isFresh("기다림")).toBe(false);
  until(day(0, 15) + 1);
  expect([state("시각"), state("종일")]).toEqual(["overdue", "active"]);
  until(day(1));
  expect(state("종일")).toBe("overdue");
  expect(grids.reads).toBe(reads);
});

describe.each([
  ["a Grid", () => <GridView level={1} parentId="p" />],
  ["the Ideas page's map", mapOfIdeasPage],
])("%s", (_, screenOf) => {
  beforeEach(openMap);

  it("is right within a minute after the computer slept", () => {
    render(screenOf());
    vi.setSystemTime(day(1, 8));
    expect(state("종일")).toBe("active");
    act(() => void vi.advanceTimersByTime(60_000));
    expect([state("시각"), state("종일"), isFresh("기다림")]).toEqual(["overdue", "overdue", false]);
  });

  it("is right at once when the tab is looked at again", () => {
    render(screenOf());
    vi.setSystemTime(day(1, 8));
    act(() => void window.dispatchEvent(new Event("focus")));
    expect([state("시각"), state("종일")]).toEqual(["overdue", "overdue"]);
  });

  it("draws a task that arrives with its deadline already behind the clock as overdue", () => {
    render(screenOf());
    until(day(0, 11));
    grids.byParent.set("p", { nodes: NODES, bits: [...BITS, bit({ id: "late", title: "늦게 옴", x: 12, deadline: day(0, 10) })], isLoading: false });
    redraw();
    act(() => void vi.advanceTimersByTime(0));
    expect(state("늦게 옴")).toBe("overdue");
  });
});
