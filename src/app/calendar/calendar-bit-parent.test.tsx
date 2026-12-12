import "@testing-library/jest-dom/vitest";
import { act, cleanup, render, screen } from "@testing-library/react";
import type { ReactNode } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { baseEntities } from "@/lib/db/boundary-cases";
import { useCalendarStore } from "@/stores/calendar-store";
import type { Node } from "@/types";

// The Calendar's Add Bit with the real dialog and parent selector: the Node the Pool is drilled
// into is the default parent only when it passes the selector's rule (SPEC Quick Capture, Outside
// a Grid; R23).

const capturedCallbacks = vi.hoisted(() => ({
  onBitCreate: undefined as (() => void) | undefined,
}));
const calendarData = vi.hoisted(() => ({ nodes: [] as Node[] }));

vi.mock("@/components/layout/sidebar", () => ({
  Sidebar: (props: { onBitCreate?: () => void }) => {
    capturedCallbacks.onBitCreate = props.onBitCreate;
    return null;
  },
}));
vi.mock("@/hooks/use-calendar-data", () => ({
  useCalendarData: () => ({ nodes: calendarData.nodes }),
}));
vi.mock("@/hooks/use-breadcrumb-chain", () => ({ useBreadcrumbChain: () => [] }));
vi.mock("@/hooks/use-grid-actions", () => ({
  useGridActions: () => ({ createBit: vi.fn(), createNode: vi.fn(), getGridOccupancy: vi.fn() }),
}));
vi.mock("motion/react", () => ({
  motion: { aside: "div" },
  AnimatePresence: ({ children }: { children: ReactNode }) => children,
}));
vi.mock("@dnd-kit/core", () => ({
  DndContext: ({ children }: { children: ReactNode }) => children,
  closestCorners: () => null,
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
vi.mock("@/components/calendar/items-pool", () => ({ ItemsPool: () => null }));
vi.mock("@/components/calendar/node-pool", () => ({ NodePool: () => null }));
vi.mock("@/components/shared/deadline-conflict-modal", () => ({ DeadlineConflictModal: () => null }));
vi.mock("@/components/grid/create-node-dialog", () => ({ CreateNodeDialog: () => null }));

const { default: CalendarLayout } = await import("@/app/calendar/layout");

function node(id: string, title: string, overrides: Partial<Node> = {}): Node {
  return { ...baseEntities.node, id, title, ...overrides };
}

const inbox = node("inbox", "Inbox", { systemRole: "inbox" });
const archive = node("archive", "Archive", { systemRole: "archive_view" });
const work = node("work", "Work");

function openAddBit() {
  render(
    <CalendarLayout>
      <div />
    </CalendarLayout>,
  );
  act(() => {
    capturedCallbacks.onBitCreate?.();
  });
}

describe("Calendar Add Bit default parent (R23)", () => {
  beforeEach(() => {
    calendarData.nodes = [inbox, archive, work];
  });

  afterEach(() => {
    cleanup();
    vi.clearAllMocks();
    useCalendarStore.setState({ drillDownPath: [] });
  });

  it.each([
    ["the Inbox", "inbox"],
    ["the Archive", "archive"],
  ])("opens the selector with no parent when the Pool is drilled into %s", (_label, id) => {
    useCalendarStore.setState({ drillDownPath: [id] });
    openAddBit();

    expect(screen.getByText("Browse root nodes")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Select Work" })).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Select Inbox" })).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Select Archive" })).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Create Bit" })).toBeDisabled();
  });

  it("preselects the ordinary Node the Pool is drilled into", () => {
    useCalendarStore.setState({ drillDownPath: [work.id] });
    openAddBit();

    expect(screen.queryByText("Browse root nodes")).not.toBeInTheDocument();
    expect(screen.getByText("Work")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Change" })).toBeInTheDocument();
  });

  it("returns to browsing with Create Bit off when the chosen parent stops passing", () => {
    useCalendarStore.setState({ drillDownPath: [work.id] });
    openAddBit();
    expect(screen.getByRole("button", { name: "Change" })).toBeInTheDocument();

    // Work archived in another tab.
    calendarData.nodes = [inbox, archive];
    act(() => {
      useCalendarStore.setState({ isPoolCollapsed: true });
    });

    expect(screen.getByText("Browse root nodes")).toBeInTheDocument();
    expect(screen.getByText("Select a parent node to enable creation.")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Create Bit" })).toBeDisabled();
  });

  it("keeps a default that failed at opening dropped when it later passes", () => {
    const old = node("old", "Old", { archivedAt: 5 });
    calendarData.nodes = [inbox, archive, work, old];
    useCalendarStore.setState({ drillDownPath: [old.id] });
    openAddBit();
    expect(screen.getByRole("button", { name: "Create Bit" })).toBeDisabled();

    // Unarchived in another tab while the dialog is open.
    calendarData.nodes = [inbox, archive, work, { ...old, archivedAt: null }];
    act(() => {
      useCalendarStore.setState({ isPoolCollapsed: true });
    });

    expect(screen.getByText("Browse root nodes")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Create Bit" })).toBeDisabled();
  });
});
