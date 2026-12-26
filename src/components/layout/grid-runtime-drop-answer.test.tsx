import "@testing-library/jest-dom/vitest";
import { useDraggable, useDroppable } from "@dnd-kit/core";
import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import { useDropAnswer } from "@/hooks/use-drop-answer";
import { baseEntities } from "@/lib/db/boundary-cases";
import { getGridCellDropId } from "@/lib/grid-dnd";
import { GridRuntime } from "./grid-runtime";

// The one answer reaches what is drawn on the Grid: the real drag, the real read and the real provider.

const parent = { ...baseEntities.node, id: "p", title: "Plans", level: 0, parentId: null, systemRole: null, deletedAt: null, archivedAt: null };
const task = { ...baseEntities.bit, id: "b", title: "Task", parentId: "p", x: 5, y: 0, deletedAt: null, archivedAt: null };

vi.stubGlobal("ResizeObserver", class { observe() {} unobserve() {} disconnect() {} });
vi.mock("next/navigation", () => ({
  useParams: () => ({ nodeId: "p" }),
  usePathname: () => "/grid/p",
  useSearchParams: () => new URLSearchParams(),
  useRouter: () => ({ push: vi.fn(), replace: vi.fn() }),
}));
vi.mock("@/hooks/use-node", async (original) => ({ ...(await original<object>()), useRoutedNode: () => ({ status: "found", node: parent }) }));
vi.mock("@/hooks/use-grid-actions", () => ({ useGridActions: () => ({ moveToTrash: vi.fn() }) }));
vi.mock("@/components/layout/sidebar", () => ({ Sidebar: () => null }));
vi.mock("@/lib/db/datastore", () => {
  const none = async () => ({ nodes: [], bits: [] });
  const store = { getAllActiveNodes: async () => [parent], getAllActiveBits: async () => [task], getTrashedItems: none, getArchivedItems: none };
  return {
    getDataStore: async () => store,
    liveRead: (read: (from: typeof store) => Promise<unknown>) => ({
      subscribe: ({ next }: { next: (value: unknown) => void }) => {
        void Promise.resolve().then(() => read(store)).then(next, () => {});
        return { unsubscribe: () => {} };
      },
    }),
  };
});
afterEach(cleanup);

function Page() {
  const { attributes, listeners, setNodeRef } = useDraggable({ id: "draggable-b", data: { id: "b", type: "bit", parentId: "p", title: "Task" } });
  const { setNodeRef: setCellRef } = useDroppable({ id: getGridCellDropId("p", 7, 2), data: { kind: "grid-cell", parentId: "p", x: 7, y: 2 } });
  return (
    <>
      <div ref={setNodeRef} {...attributes} {...listeners} data-testid="card" />
      <div ref={setCellRef} />
      <output data-testid="answer">{JSON.stringify(useDropAnswer())}</output>
    </>
  );
}

it("gives the Grid the answer of the drag that is going on, and none once it has ended", async () => {
  render(<GridRuntime><Page /></GridRuntime>);
  const card = screen.getByTestId("card");
  const answer = () => screen.getByTestId("answer").textContent;
  expect(answer()).toBe("null");
  card.focus();
  await act(async () => void fireEvent.keyDown(card, { code: "Space", key: " " }));
  await waitFor(() => expect(answer()).toBe(JSON.stringify({ kind: "move", cell: { x: 7, y: 2 } })));
  // The library hears its keys from the next turn on.
  await act(() => new Promise((done) => setTimeout(done, 5)));
  await act(async () => void fireEvent.keyDown(document, { code: "Escape", key: "Escape" }));
  await waitFor(() => expect(answer()).toBe("null"));
});
