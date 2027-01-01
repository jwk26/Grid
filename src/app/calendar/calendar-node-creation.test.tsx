import "@testing-library/jest-dom/vitest";
import { act, cleanup, fireEvent, render as baseRender, screen, waitFor } from "@testing-library/react";
import { baseEntities } from "@/lib/db/boundary-cases";
import type { ReactNode } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { useQuickCaptureStore } from "@/stores/quick-capture-store";
import { useCalendarStore } from "@/stores/calendar-store";

const createNodeMock = vi.hoisted(() => vi.fn().mockResolvedValue({}));
const getGridOccupancyMock = vi.hoisted(() => vi.fn().mockResolvedValue(new Set()));

vi.mock("next/navigation", () => ({
  usePathname: () => "/calendar/weekly",
  useSearchParams: () => new URLSearchParams(),
  useRouter: () => ({ push: vi.fn() }),
}));
vi.mock("@/hooks/use-node", async (original) => ({ ...(await original<object>()), useRoutedNode: () => ({ status: "pending", node: null }) }));
vi.mock("@/lib/db/datastore", () => ({
  getDataStore: async () => ({ getNode: async (id: string) => ({ ...baseEntities.node, id, title: "Plans", deadline: null }) }),
  liveRead: () => ({ subscribe: ({ next }: { next: (cells: Set<string>) => void }) => (next(new Set()), { unsubscribe: () => {} }) }),
}));
vi.mock("@/components/layout/sidebar", () => ({ Sidebar: () => null }));
vi.mock("@/hooks/use-first-color", () => ({ useFirstColor: () => "hsl(16, 65%, 65%)" }));
vi.mock("@/hooks/use-grid-actions", () => ({
  useGridActions: () => ({ createNode: createNodeMock, getGridOccupancy: getGridOccupancyMock }),
}));

vi.mock("motion/react", () => ({
  motion: { aside: "div" },
  AnimatePresence: ({ children }: { children: ReactNode }) => children,
}));

vi.mock("@dnd-kit/core", () => ({
  DndContext: ({ children }: { children: ReactNode }) => children,
}));

vi.mock("@/hooks/use-dnd", () => ({
  useDnd: () => ({
    conflictState: { open: false, parentDeadline: 0, parentDeadlineAllDay: false },
    handleConflictKeepChild: vi.fn(),
    handleConflictUpdateParent: vi.fn(),
    handleDragEnd: vi.fn(),
    handleDragOver: vi.fn(),
    handleDragStart: vi.fn(),
    overTargetId: null,
    sensors: [],
  }),
}));

vi.mock("@/hooks/use-calendar-data", () => ({ CalendarDataProvider: ({ children }: { children: ReactNode }) => children }));
vi.mock("@/components/calendar/items-pool", () => ({
  ItemsPool: () => null,
}));

vi.mock("@/components/calendar/node-pool", () => ({
  NodePool: () => null,
}));

vi.mock("@/components/shared/deadline-conflict-modal", () => ({
  DeadlineConflictModal: () => null,
}));

const { default: CalendarLayout } = await import("@/app/calendar/layout");
const { EntrySurface } = await import("@/components/quick-capture/entry-surface");
const { CreateDialogs } = await import("@/components/grid/create-dialogs");

// The create dialogs live in the one host beside every page (Task 291).
const withHost = (ui: ReactNode) => <>{ui}<EntrySurface /><CreateDialogs /></>;
function render(ui: ReactNode) {
  const view = baseRender(withHost(ui));
  return { ...view, rerender: (next: ReactNode) => view.rerender(withHost(next)) };
}

/** Through the real `+` menu. */
async function add(name: "프로젝트" | "할 일") {
  act(() => useQuickCaptureStore.getState().toggleEntry(false));
  fireEvent.click(await screen.findByRole("menuitem", { name }));
  await waitFor(() => expect(screen.queryByRole("menu")).toBeNull());
  await act(() => new Promise((done) => setTimeout(done, 5)));
}

describe("CalendarLayout node creation", () => {
  beforeEach(() => {
    vi.stubGlobal("ResizeObserver", class { observe() {} disconnect() {} });
    useCalendarStore.setState({ isPoolCollapsed: false });
  });

  afterEach(() => {
    cleanup();
    vi.clearAllMocks();
  });

  it("opens the create window from the + menu", async () => {
    render(
      <CalendarLayout>
        <div />
      </CalendarLayout>,
    );

    await add("프로젝트");

    expect(await screen.findByRole("dialog")).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "만들기" })).toBeInTheDocument();
  });

  it("calls createNode with parentId null, level 0, deadline null on submit", async () => {
    render(
      <CalendarLayout>
        <div />
      </CalendarLayout>,
    );

    await add("프로젝트");

    await screen.findByRole("dialog");

    fireEvent.change(screen.getByLabelText("제목"), { target: { value: "Test Node" } });
    fireEvent.click(screen.getByRole("button", { name: "프로젝트 만들기" }));

    await waitFor(() => {
      expect(createNodeMock).toHaveBeenCalledWith(
        expect.objectContaining({ parentId: null, level: 0, deadline: null }), expect.objectContaining({ report: false }));
    });
  });

  it("shows the create-dialog sentence naming Home when the root grid is full", async () => {
    getGridOccupancyMock.mockResolvedValueOnce(
      new Set(Array.from({ length: 18 * 9 }, (_, i) => `${i % 18},${Math.floor(i / 18)}`)),
    );
    render(
      <CalendarLayout>
        <div />
      </CalendarLayout>,
    );

    await add("프로젝트");

    await screen.findByRole("dialog");
    fireEvent.change(screen.getByLabelText("제목"), { target: { value: "Full" } });
    fireEvent.click(screen.getByRole("button", { name: "프로젝트 만들기" }));

    expect(
      await screen.findByText("빈 칸이 없어요. 항목을 옮기거나 지워 주세요."),
    ).toBeInTheDocument();
    expect(createNodeMock).not.toHaveBeenCalled();
  });

  it("creates a Node at the first empty cell of the left half on an empty Home", async () => {
    render(
      <CalendarLayout>
        <div />
      </CalendarLayout>,
    );
    await add("프로젝트");
    await screen.findByRole("dialog");
    fireEvent.change(screen.getByLabelText("제목"), { target: { value: "First" } });
    fireEvent.click(screen.getByRole("button", { name: "프로젝트 만들기" }));

    await waitFor(() => {
      expect(createNodeMock).toHaveBeenCalledWith(
        expect.objectContaining({ x: 0, y: 0 }), expect.objectContaining({ report: false }));
    });
  });

  it("creates a Node in the right half when the left half is full", async () => {
    const leftHalf = new Set<string>();
    for (let x = 0; x < 9; x += 1) {
      for (let y = 0; y < 9; y += 1) leftHalf.add(`${x},${y}`);
    }
    getGridOccupancyMock.mockResolvedValueOnce(leftHalf);
    render(
      <CalendarLayout>
        <div />
      </CalendarLayout>,
    );
    await add("프로젝트");
    await screen.findByRole("dialog");
    fireEvent.change(screen.getByLabelText("제목"), { target: { value: "Overflow" } });
    fireEvent.click(screen.getByRole("button", { name: "프로젝트 만들기" }));

    await waitFor(() => {
      expect(createNodeMock).toHaveBeenCalledWith(
        expect.objectContaining({ x: 9, y: 0 }), expect.objectContaining({ report: false }));
    });
  });

  it("closes dialog after successful create", async () => {
    render(
      <CalendarLayout>
        <div />
      </CalendarLayout>,
    );

    await add("프로젝트");

    await screen.findByRole("dialog");

    fireEvent.change(screen.getByLabelText("제목"), { target: { value: "My Node" } });
    fireEvent.click(screen.getByRole("button", { name: "프로젝트 만들기" }));

    await waitFor(() => {
      expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    });
  });
});
