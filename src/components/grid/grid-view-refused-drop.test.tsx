import "@testing-library/jest-dom/vitest";
import { DndContext, KeyboardSensor, useDndContext, useSensor, useSensors } from "@dnd-kit/core";
import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import { baseEntities } from "@/lib/db/boundary-cases";
import { getGridNodeDropId } from "@/lib/grid-dnd";
import { GridView } from "./grid-view";

// A refused move shows the card in both cells for a moment (Phase 65 mi-13): the one that fades out must not
// take the drag registration of the one that is back.

const grid = vi.hoisted(() => ({ nodes: [] as unknown[], bits: [] as unknown[], isLoading: false }));
// The Grid hears of its size; jsdom has no layout.
vi.stubGlobal("ResizeObserver", class { observe() {} unobserve() {} disconnect() {} });
vi.mock("next/navigation", () => ({ usePathname: () => "/grid/p", useSearchParams: () => new URLSearchParams(), useRouter: () => ({ push: vi.fn() }) }));
vi.mock("@/hooks/use-card-counts", async () => {
  const { readCounts } = await import("@/hooks/card-counts-test-utils");
  return { useCardCounts: () => readCounts };
});
vi.mock("@/hooks/use-aging-inputs", () => ({ useAgingInputs: () => new Map() }));
vi.mock("@/hooks/use-grid-data", () => ({ useGridData: () => ({ ...grid }) }));

afterEach(cleanup);

/** Says whether the project can be dropped onto. */
function Probe() {
  const { droppableContainers } = useDndContext();
  const read = () => {
    const container = droppableContainers.get(getGridNodeDropId("a"));
    return String(container !== undefined && !container.disabled && container.node.current?.isConnected === true);
  };
  return <button data-testid="probe" onClick={(event) => (event.currentTarget.value = read())} type="button" />;
}
/** `turn` makes the Grid draw again: its data comes from a mock. */
function Page({ turn }: { turn: number }) {
  const sensors = useSensors(useSensor(KeyboardSensor));
  return (
    <DndContext sensors={sensors}>
      <GridView key="grid" level={1} onDelete={() => turn} parentId="p" />
      <Probe />
    </DndContext>
  );
}

it.each(["bit", "node"] as const)("lets a %s be dragged again after its move was refused", async (kind) => {
  const at = (x: number) => {
    const item = { ...(kind === "bit" ? baseEntities.bit : baseEntities.node), id: "a", title: "우유", parentId: "p", x, y: 0, deletedAt: null, archivedAt: null };
    Object.assign(grid, kind === "bit" ? { bits: [item], nodes: [] } : { nodes: [{ ...item, systemRole: null }], bits: [] });
  };
  const cards = () => document.querySelectorAll<HTMLElement>('[data-grid-stop="a"]');
  at(2);
  const { rerender } = render(<Page turn={0} />);
  at(5);
  rerender(<Page turn={1} />);
  expect(cards()).toHaveLength(2);
  at(2);
  rerender(<Page turn={2} />);
  await waitFor(() => expect(cards()).toHaveLength(1), { timeout: 3000 });

  if (kind === "node") {
    const probe = screen.getByTestId<HTMLButtonElement>("probe");
    fireEvent.click(probe);
    expect(probe.value).toBe("true");
  }
  const [card] = cards();
  expect(card.closest("[data-grid-cell]")).toHaveAttribute("data-grid-cell", "2,0");
  card.focus();
  await act(async () => void fireEvent.keyDown(card, { code: "Space", key: " " }));
  await waitFor(() => expect(card).toHaveAttribute("data-drag-active", "true"));
});
