import "@testing-library/jest-dom/vitest";
import { act, cleanup, fireEvent, render as baseRender, screen, waitFor } from "@testing-library/react";
import type { ReactNode } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { baseEntities } from "@/lib/db/boundary-cases";
import { ENTER_SEQUENCE, pressEnter } from "@/lib/locale/ime-test-utils";
import { useCalendarStore } from "@/stores/calendar-store";

const capturedCallbacks = vi.hoisted(() => ({
  onBitCreate: undefined as (() => void) | undefined,
}));

const capturedBitDialogProps = vi.hoisted(() => ({
  onSubmit: undefined as ((v: unknown) => Promise<void>) | undefined,
  open: false,
  requireParent: false,
  defaultParentId: null as string | null | undefined,
}));

// The composition-guard test renders the real dialog; every other test keeps the capturing stub.
const realDialog = vi.hoisted(() => ({ on: false }));

vi.mock("next/navigation", () => ({
  usePathname: () => "/calendar/weekly",
  useSearchParams: () => new URLSearchParams(),
  useRouter: () => ({ push: vi.fn() }),
}));
vi.mock("@/hooks/use-node", async (original) => ({ ...(await original<object>()), useRoutedNode: () => ({ status: "pending", node: null }) }));
vi.mock("@/lib/db/datastore", () => ({
  getDataStore: async () => ({ getNode: async (id: string) => ({ ...baseEntities.node, id, title: "Plans", deadline: null }) }),
  liveRead: () => ({ subscribe: () => ({ unsubscribe: () => {} }) }),
}));
vi.mock("@/hooks/use-calendar-data", () => ({
  useCalendarData: () => ({
    nodes: [{ ...baseEntities.node, id: "parent-123", title: "Plans" }],
  }),
}));

const createBitMock = vi.hoisted(() => vi.fn().mockResolvedValue({}));
const getGridOccupancyMock = vi.hoisted(() => vi.fn().mockResolvedValue(new Set()));

vi.mock("@/components/layout/sidebar", () => ({
  Sidebar: (props: { onBitCreate?: () => void; onNodeCreate?: () => void }) => {
    capturedCallbacks.onBitCreate = props.onBitCreate;
    return null;
  },
}));

vi.mock("@/components/grid/create-bit-dialog", async () => {
  const actual = await vi.importActual<typeof import("@/components/grid/create-bit-dialog")>(
    "@/components/grid/create-bit-dialog",
  );
  return {
    CreateBitDialog: (props: {
      open: boolean;
      onOpenChange: (open: boolean) => void;
      onSubmit: (v: unknown) => Promise<void>;
      requireParent?: boolean;
      defaultParentId?: string | null;
      error?: string;
    }) => {
      if (realDialog.on) return <actual.CreateBitDialog {...props} />;
      capturedBitDialogProps.onSubmit = props.onSubmit;
      capturedBitDialogProps.open = props.open;
      capturedBitDialogProps.requireParent = props.requireParent ?? false;
      capturedBitDialogProps.defaultParentId = props.defaultParentId;
      return props.open ? (
        <div role="dialog" data-testid="bit-dialog">
          {props.error}
        </div>
      ) : null;
    },
  };
});

vi.mock("@/hooks/use-grid-actions", () => ({
  useGridActions: () => ({
    createBit: createBitMock,
    createNode: vi.fn(),
    getGridOccupancy: getGridOccupancyMock,
  }),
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
const { CreateDialogs } = await import("@/components/grid/create-dialogs");

// The create dialogs live in the one host beside every page (Task 291).
const withHost = (ui: ReactNode) => <>{ui}<CreateDialogs /></>;
function render(ui: ReactNode) {
  const view = baseRender(withHost(ui));
  return { ...view, rerender: (next: ReactNode) => view.rerender(withHost(next)) };
}

describe("CalendarLayout bit creation", () => {
  beforeEach(() => {
    useCalendarStore.setState({ isPoolCollapsed: false, drillDownPath: [] });
    capturedCallbacks.onBitCreate = undefined;
    capturedBitDialogProps.open = false;
    capturedBitDialogProps.onSubmit = undefined;
    capturedBitDialogProps.requireParent = false;
    capturedBitDialogProps.defaultParentId = null;
  });

  afterEach(() => {
    cleanup();
    vi.clearAllMocks();
    realDialog.on = false;
  });

  it("opens CreateBitDialog when onBitCreate callback is invoked", async () => {
    render(
      <CalendarLayout>
        <div />
      </CalendarLayout>,
    );

    act(() => {
      capturedCallbacks.onBitCreate?.();
    });

    expect(await screen.findByTestId("bit-dialog")).toBeInTheDocument();
  });

  it("passes requireParent=true to CreateBitDialog", async () => {
    render(
      <CalendarLayout>
        <div />
      </CalendarLayout>,
    );

    act(() => {
      capturedCallbacks.onBitCreate?.();
    });

    await screen.findByTestId("bit-dialog");
    expect(capturedBitDialogProps.requireParent).toBe(true);
  });

  it("passes defaultParentId=null when drillDownPath is empty", async () => {
    render(
      <CalendarLayout>
        <div />
      </CalendarLayout>,
    );

    act(() => {
      capturedCallbacks.onBitCreate?.();
    });

    await screen.findByTestId("bit-dialog");
    expect(capturedBitDialogProps.defaultParentId).toBeNull();
  });

  it("passes defaultParentId from drillDownPath when pool is drilled in", async () => {
    useCalendarStore.setState({ drillDownPath: ["node-abc"] });

    render(
      <CalendarLayout>
        <div />
      </CalendarLayout>,
    );

    act(() => {
      capturedCallbacks.onBitCreate?.();
    });

    await screen.findByTestId("bit-dialog");
    expect(capturedBitDialogProps.defaultParentId).toBe("node-abc");
  });

  it("calls createBit with parentId from submitted values and deadline null", async () => {
    render(
      <CalendarLayout>
        <div />
      </CalendarLayout>,
    );

    act(() => {
      capturedCallbacks.onBitCreate?.();
    });

    await screen.findByTestId("bit-dialog");

    await act(async () => {
      await capturedBitDialogProps.onSubmit?.({
        title: "Test Bit",
        description: "",
        icon: "circle",
        priority: null,
        parentId: "parent-123",
        deadline: null,
        deadlineAllDay: false,
      });
    });

    await waitFor(() => {
      expect(createBitMock).toHaveBeenCalledWith(
        expect.objectContaining({ parentId: "parent-123", deadline: null }), expect.objectContaining({ report: false }));
    });
  });

  it("shows the create-dialog sentence naming the chosen parent when its Grid is full", async () => {
    getGridOccupancyMock.mockResolvedValueOnce(
      new Set(Array.from({ length: 18 * 9 }, (_, i) => `${i % 18},${Math.floor(i / 18)}`)),
    );
    render(
      <CalendarLayout>
        <div />
      </CalendarLayout>,
    );

    act(() => {
      capturedCallbacks.onBitCreate?.();
    });

    await screen.findByTestId("bit-dialog");

    await act(async () => {
      await capturedBitDialogProps.onSubmit?.({
        title: "Test Bit",
        description: "",
        icon: "circle",
        priority: null,
        parentId: "parent-123",
        parentTitle: "Plans",
        deadline: null,
        deadlineAllDay: false,
      });
    });

    expect(
      await screen.findByText("“Plans” has no empty cell. Move or delete an item to make room."),
    ).toBeInTheDocument();
    expect(createBitMock).not.toHaveBeenCalled();
  });

  it("names the chosen parent when the server says it can't hold the Bit (R23)", async () => {
    const { WriteRejectedError } = await import("@/lib/db/write-errors");
    createBitMock.mockRejectedValueOnce(new WriteRejectedError("parent_inactive", { code: "parent_inactive" }));
    render(
      <CalendarLayout>
        <div />
      </CalendarLayout>,
    );

    act(() => {
      capturedCallbacks.onBitCreate?.();
    });

    await screen.findByTestId("bit-dialog");

    await act(async () => {
      await capturedBitDialogProps.onSubmit?.({
        title: "Test Bit",
        description: "",
        icon: "circle",
        priority: null,
        parentId: "parent-123",
        parentTitle: "Plans",
        deadline: null,
        deadlineAllDay: false,
      });
    });

    expect(await screen.findByText("Couldn't create “Test Bit”. “Plans” can't hold it.")).toBeInTheDocument();
  });

  async function submitBitUnder(parentId: string) {
    render(
      <CalendarLayout>
        <div />
      </CalendarLayout>,
    );
    act(() => {
      capturedCallbacks.onBitCreate?.();
    });
    await screen.findByTestId("bit-dialog");
    await act(async () => {
      await capturedBitDialogProps.onSubmit?.({
        title: "Test Bit",
        description: "",
        icon: "circle",
        priority: null,
        parentId,
        deadline: null,
        deadlineAllDay: false,
      });
    });
  }

  it("creates a Bit at the first empty cell of the right half under an empty parent", async () => {
    await submitBitUnder("parent-123");

    expect(createBitMock).toHaveBeenCalledWith(
      expect.objectContaining({ parentId: "parent-123", x: 9, y: 0 }), expect.objectContaining({ report: false }));
  });

  it("creates a Bit in the left half when the right half is full", async () => {
    const rightHalf = new Set<string>();
    for (let x = 9; x < 18; x += 1) {
      for (let y = 0; y < 9; y += 1) rightHalf.add(`${x},${y}`);
    }
    getGridOccupancyMock.mockResolvedValueOnce(rightHalf);
    await submitBitUnder("parent-123");

    expect(createBitMock).toHaveBeenCalledWith(
      expect.objectContaining({ parentId: "parent-123", x: 0, y: 0 }), expect.objectContaining({ report: false }));
  });

  it("closes dialog after successful bit create", async () => {
    render(
      <CalendarLayout>
        <div />
      </CalendarLayout>,
    );

    act(() => {
      capturedCallbacks.onBitCreate?.();
    });

    await screen.findByTestId("bit-dialog");

    await act(async () => {
      await capturedBitDialogProps.onSubmit?.({
        title: "Test Bit",
        description: "",
        icon: "circle",
        priority: null,
        parentId: "parent-123",
        deadline: null,
        deadlineAllDay: false,
      });
    });

    await waitFor(() => {
      expect(screen.queryByTestId("bit-dialog")).not.toBeInTheDocument();
    });
  });

  it("Title (real dialog): Enter during IME composition does nothing; the Enter after composition acts once", async () => {
    realDialog.on = true;
    useCalendarStore.setState({ drillDownPath: ["parent-123"] });
    render(
      <CalendarLayout>
        <div />
      </CalendarLayout>,
    );
    act(() => {
      capturedCallbacks.onBitCreate?.();
    });
    const field = await screen.findByLabelText("Title");
    fireEvent.change(field, { target: { value: "Test Bit" } });

    for (const kind of ENTER_SEQUENCE) {
      await act(async () => {
        pressEnter(field, kind);
        for (let i = 0; i < 10; i++) await Promise.resolve();
      });
      expect(createBitMock).toHaveBeenCalledTimes(kind === "plain" ? 1 : 0);
    }
    expect(createBitMock).toHaveBeenCalledWith(
      expect.objectContaining({ title: "Test Bit", parentId: "parent-123" }),
      expect.objectContaining({ report: false }),
    );
  });
});
