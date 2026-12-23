import { WriteOutcomeUnknownError, WriteRejectedError } from "@/lib/db/write-errors";
import "@testing-library/jest-dom/vitest";
import { act, cleanup, fireEvent, render, renderHook, screen, waitFor } from "@testing-library/react";
import type { ComponentProps } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { GRID_COLS, GRID_ROWS } from "@/lib/constants";
import { ENTER_SEQUENCE, pressEnter } from "@/lib/locale/ime-test-utils";
import { useEditModeStore } from "@/stores/edit-mode-store";
import { useEscapeLayer } from "@/hooks/use-escape-layers";
import { useQuickCaptureStore } from "@/stores/quick-capture-store";
import { useToastAnchorStore } from "@/stores/toast-anchor-store";
import type { Bit, Node } from "@/types";
import * as nodeGridPage from "@/app/(grid)/grid/[nodeId]/page";
import { NodeGridBody } from "./node-grid-body";
import { useAddFlow } from "./add-flow-context";
import { ItemMenu } from "@/components/grid/item-menu";
import { GridRuntime } from "./grid-runtime";

function fullGrid(): Set<string> {
  const keys = new Set<string>();
  for (let x = 0; x < GRID_COLS; x += 1) {
    for (let y = 0; y < GRID_ROWS; y += 1) {
      keys.add(`${x},${y}`);
    }
  }
  return keys;
}

const NEXT_APP_PAGE_EXPORT_NAMES = new Set([
  "default",
  "config",
  "generateStaticParams",
  "unstable_instant",
  "unstable_dynamicStaleTime",
  "revalidate",
  "dynamic",
  "dynamicParams",
  "fetchCache",
  "preferredRegion",
  "runtime",
  "maxDuration",
  "metadata",
  "generateMetadata",
  "viewport",
  "generateViewport",
]);

const useParamsMock = vi.hoisted(() => vi.fn());
const useNodeMock = vi.hoisted(() => vi.fn());
const useRoutedNodeMock = vi.hoisted(() => vi.fn());
const searchParamsMock = vi.hoisted(() => ({ current: new URLSearchParams() }));
const useDndMock = vi.hoisted(() => vi.fn());
const getDataStoreMock = vi.hoisted(() => vi.fn());
const getGridOccupancyMock = vi.hoisted(() => vi.fn());
const createNodeMock = vi.hoisted(() => vi.fn());
const createBitMock = vi.hoisted(() => vi.fn());
const moveToTrashMock = vi.hoisted(() => vi.fn().mockResolvedValue(undefined));
const toastErrorMock = vi.hoisted(() => vi.fn());
// The toast helper raises every toast through `toast.custom()` (Task 282): a custom call counts as
// a toast here, so the "no toast" checks can fail.
const toastMock = vi.hoisted(() => {
  const toast = vi.fn();
  return Object.assign(toast, { error: toastErrorMock, custom: vi.fn((...args: unknown[]) => toast(...args)), dismiss: vi.fn() });
});
// The composition-guard test renders the real Create Node dialog; the other tests keep the stub.
const realCreateNodeDialog = vi.hoisted(() => ({ on: false }));
const createNodeDialogSubmission = vi.hoisted(() => ({
  current: {
    title: "  New node  ",
    icon: "Folder",
    colorHex: "#ff0000",
    deadline: null as number | null,
    deadlineAllDay: false,
  },
}));
const createBitDialogSubmission = vi.hoisted(() => ({
  current: {
    title: "  New bit  ",
    icon: "Box",
    deadline: null as number | null,
    deadlineAllDay: false,
    priority: "high" as Bit["priority"],
    description: "Bit description",
    parentId: undefined as string | null | undefined,
    parentTitle: undefined as string | null | undefined,
  },
}));

vi.mock("next/navigation", () => ({
  useParams: useParamsMock,
  useSearchParams: () => searchParamsMock.current,
  useRouter: () => ({ push: vi.fn(), replace: vi.fn() }),
}));

vi.mock("sonner", () => ({
  toast: toastMock,
}));

const dndContextProps = vi.hoisted(() => ({
  current: undefined as
    | {
        onDragStart?: (event: unknown) => void;
        onDragEnd?: (event: unknown) => unknown;
        onDragCancel?: (event: unknown) => void;
      }
    | undefined,
}));

// Passes children through and keeps the handlers, so a test can fire drag events.
vi.mock("@dnd-kit/core", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@dnd-kit/core")>();

  return {
    ...actual,
    DndContext: (props: {
      children: React.ReactNode;
      onDragStart?: (event: unknown) => void;
      onDragEnd?: (event: unknown) => unknown;
      onDragCancel?: (event: unknown) => void;
    }) => {
      dndContextProps.current = props;
      return <>{props.children}</>;
    },
  };
});

// `useRoutedNode` is derived from `useNodeMock` like the real hook: a value of another id is not
// the routed Node, and null is not yet read. A test sets `useRoutedNodeMock` to force a state.
vi.mock("@/hooks/use-node", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@/hooks/use-node")>();
  return {
    ...actual,
    useNode: useNodeMock,
    useRoutedNode: (id: string) => {
      const forced = useRoutedNodeMock(id);
      const value = useNodeMock(id) as Node | null | undefined;
      if (forced) return forced;
      return value && value.id === id
        ? { status: "found", node: value }
        : { status: "pending", node: null };
    },
  };
});

vi.mock("@/hooks/use-dnd", () => ({
  useDnd: useDndMock,
  useTriageDnd: () => ({
    sensors: [],
    activeDragItem: null,
    overTargetId: null,
    localPlacementResult: null,
    handleDragStart: vi.fn(),
    handleDragEnd: vi.fn(),
    handleDragOver: vi.fn(),
    handlePlacementConfirm: vi.fn(),
    handlePlacementCancel: vi.fn(),
  }),
}));

vi.mock("@/hooks/use-grid-actions", () => ({
  useGridActions: () => ({
    getGridOccupancy: getGridOccupancyMock,
    createNode: createNodeMock,
    createBit: createBitMock,
    moveToTrash: moveToTrashMock,
  }),
}));

vi.mock("@/lib/db/datastore", () => ({
  getDataStore: getDataStoreMock,
  // The mocked stores never change under a subscriber, so one run per subscription is the whole
  // stream.
  liveRead: (read: (store: unknown) => Promise<unknown>) => ({
    subscribe: (observer: {
      next?: (value: unknown) => void;
      error?: (error: unknown) => void;
    }) => {
      let active = true;
      void getDataStoreMock()
        .then(read)
        .then(
          (value: unknown) => {
            if (active) observer.next?.(value);
          },
          (error: unknown) => {
            if (active) observer.error?.(error);
          },
        );
      return {
        unsubscribe: () => {
          active = false;
        },
      };
    },
  }),
}));

vi.mock("@/lib/utils/bfs", () => ({
  findNearestEmptyCell: vi.fn(),
}));

vi.mock("@/components/layout/sidebar", () => ({
  Sidebar: ({
    breadcrumbSlot,
    homeLanding,
    homeRevealHandlers,
    isAddActive,
    onAddClick,
    addDisabledReason,
  }: {
    addDisabledReason?: string;
    breadcrumbSlot?: React.ReactNode;
    homeLanding?: boolean;
    homeRevealHandlers?: {
      onPointerEnter: () => void;
      onPointerLeave: () => void;
      onPointerMove: () => void;
      onFocus: () => void;
      onBlur: () => void;
    };
    isAddActive?: boolean;
    onAddClick?: () => void;
  }) => (
    <div>
      <button
        aria-label="sidebar-home"
        data-app-role="home-button"
        data-landing={homeLanding ? "true" : "false"}
        data-reveal={homeRevealHandlers ? "true" : "false"}
        onBlur={homeRevealHandlers?.onBlur}
        onFocus={homeRevealHandlers?.onFocus}
        onPointerEnter={homeRevealHandlers?.onPointerEnter}
        onPointerLeave={homeRevealHandlers?.onPointerLeave}
        type="button"
      >
        Home
      </button>
      {breadcrumbSlot}
      <button
        aria-label="sidebar-add"
        data-active={isAddActive ? "true" : "false"}
        disabled={addDisabledReason !== undefined}
        onClick={onAddClick}
        title={addDisabledReason}
        type="button"
      >
        Add
      </button>
    </div>
  ),
}));

vi.mock("@/components/quick-capture/entry-surface", () => ({
  EntrySurface: ({
    canCreateNode,
    onClose,
    onCreateBit,
    onCreateNode,
    onScratch,
    open,
  }: {
    open: boolean;
    canCreateNode: boolean;
    onClose: () => void;
    onScratch: () => void;
    onCreateNode: () => void;
    onCreateBit: () => void;
  }) =>
    open ? (
      <div
        data-can-create-node={canCreateNode ? "true" : "false"}
        data-testid="entry-surface"
      >
        <button aria-label="entry-close" onClick={onClose} type="button">
          Close
        </button>
        <button aria-label="entry-scratch" onClick={onScratch} type="button">
          Scratch
        </button>
        {canCreateNode ? (
          <button aria-label="entry-create-node" onClick={onCreateNode} type="button">
            Node
          </button>
        ) : null}
        <button aria-label="entry-create-bit" onClick={onCreateBit} type="button">
          Bit
        </button>
      </div>
    ) : null,
}));

vi.mock("@/components/layout/breadcrumbs", async () => {
  const { forwardRef } = await import("react");

  return {
    Breadcrumbs: forwardRef<
      HTMLDivElement,
      {
        nodeId: string;
        phase: string;
        instant: boolean;
        handlers: { onPointerEnter: () => void; onPointerLeave: () => void; onPointerMove: () => void; onFocus: () => void; onBlur: () => void };
        onHeldChange: (held: boolean) => void;
      }
    >(function BreadcrumbsMock({ nodeId, phase, instant, handlers, onHeldChange }, ref) {
      return (
        <div data-testid="breadcrumbs" ref={ref}>
          <span
            data-instant={instant ? "true" : "false"}
            data-phase={phase}
            data-testid="breadcrumb-reveal"
            onPointerEnter={handlers.onPointerEnter}
            onPointerLeave={handlers.onPointerLeave}
          >
            {nodeId}
          </span>
          <button
            aria-label="segment"
            onBlur={handlers.onBlur}
            onFocus={handlers.onFocus}
            type="button"
          />
          <button aria-label="hold" onClick={() => onHeldChange(true)} type="button" />
          <button aria-label="release" onClick={() => onHeldChange(false)} type="button" />
        </div>
      );
    }),
  };
});

vi.mock("@/components/grid/create-item-chooser", () => ({
  CreateItemChooser: ({
    open,
    onChooseBit,
    onChooseNode,
  }: {
    open: boolean;
    onChooseNode: () => void;
    onChooseBit: () => void;
  }) =>
    open ? (
      <div data-testid="create-item-chooser">
        <button aria-label="choose-node" onClick={onChooseNode} type="button">
          Choose node
        </button>
        <button aria-label="choose-bit" onClick={onChooseBit} type="button">
          Choose bit
        </button>
      </div>
    ) : null,
}));

vi.mock("@/components/grid/create-node-dialog", async () => {
  const actual = await vi.importActual<typeof import("@/components/grid/create-node-dialog")>(
    "@/components/grid/create-node-dialog",
  );
  return {
    CreateNodeDialog: (props: {
      level?: number;
      open: boolean;
      onSubmit: (values: {
        title: string;
        icon: string;
        colorHex: string;
        deadline: number | null;
        deadlineAllDay: boolean;
      }) => Promise<void>;
      error?: string;
    }) => {
      if (realCreateNodeDialog.on) return <actual.CreateNodeDialog {...(props as ComponentProps<typeof actual.CreateNodeDialog>)} />;
      const { open, onSubmit, error, level } = props;
      return open ? (
        <div data-testid="create-node-dialog" data-level={level ?? ""}>
          <button
            aria-label="submit-node"
            onClick={() => void onSubmit(createNodeDialogSubmission.current)}
            type="button"
          >
            Submit node
          </button>
          {error ? <div role="alert">{error}</div> : null}
        </div>
      ) : null;
    },
  };
});

vi.mock("@/components/grid/create-bit-dialog", () => ({
  CreateBitDialog: ({
    defaultParentId,
    open,
    onSubmit,
    requireParent,
    error,
  }: {
    defaultParentId?: string | null;
    open: boolean;
    onSubmit: (values: {
      title: string;
      icon: string;
      deadline: number | null;
      deadlineAllDay: boolean;
      priority: Bit["priority"];
      description: string;
      parentId?: string | null;
      parentTitle?: string | null;
    }) => Promise<void>;
    requireParent?: boolean;
    error?: string;
  }) =>
    open ? (
      <button
        aria-label="submit-bit"
        data-default-parent-id={defaultParentId ?? ""}
        data-error={error ?? ""}
        data-require-parent={requireParent ? "true" : "false"}
        onClick={() => void onSubmit(createBitDialogSubmission.current)}
        type="button"
      >
        Submit bit
      </button>
    ) : null,
}));

vi.mock("@/components/grid/edit-mode-overlay", () => ({
  EditModeOverlay: () => <div data-testid="edit-mode-overlay" />,
}));

vi.mock("@/components/grid/grid-view", () => ({
  GridView: ({ level, parentId }: { level: number; parentId: string }) => (
    <div data-level={level} data-parent-id={parentId} data-testid="grid-view" />
  ),
}));

vi.mock("@/components/triage/scratch-pool", () => ({
  ScratchPool: () => <div data-testid="scratch-pool" />,
}));

vi.mock("@/components/grid/edit-node-dialog", () => ({
  EditNodeDialog: ({
    open,
    node,
  }: {
    open: boolean;
    node: Node | null;
  }) => (open ? <div data-testid="edit-node-dialog">{node?.id}</div> : null),
}));

function createNode(overrides: Partial<Node>): Node {
  return {
    id: overrides.id ?? crypto.randomUUID(),
    title: overrides.title ?? "Node",
    color: overrides.color ?? "hsl(221, 83%, 53%)",
    icon: overrides.icon ?? "Folder",
    deadline: overrides.deadline ?? null,
    deadlineAllDay: overrides.deadlineAllDay ?? false,
    mtime: overrides.mtime ?? 1,
    createdAt: overrides.createdAt ?? 1,
    parentId: overrides.parentId ?? null,
    level: overrides.level ?? 0,
    x: overrides.x ?? 0,
    y: overrides.y ?? 0,
    deletedAt: overrides.deletedAt ?? null,
    archivedAt: overrides.archivedAt ?? null,
    systemRole: overrides.systemRole ?? null,
    hiddenFromGrid: overrides.hiddenFromGrid ?? false,
    version: overrides.version ?? 1,
    pastDeadlineDismissed: overrides.pastDeadlineDismissed ?? false,
    favoriteOrder: null,
  };
}

function RuntimeProbe() {
  const { openAddAtCell } = useAddFlow();

  return (
    <div>
      <button
        aria-label="add-at-cell"
        onClick={() => openAddAtCell(4, 3)}
        type="button"
      >
        Add at cell
      </button>
      <button
        aria-label="add-at-top-left-cell"
        onClick={() => openAddAtCell(0, 0)}
        type="button"
      >
        Add at top-left cell
      </button>
    </div>
  );
}

function createRect(left: number, top: number, width: number, height: number): DOMRect {
  return new DOMRect(left, top, width, height);
}

describe("GridRuntime", () => {
  it("does not expose exports unsupported by Next.js app pages", () => {
    const unsupportedExports = Object.keys(nodeGridPage).filter(
      (name) => !NEXT_APP_PAGE_EXPORT_NAMES.has(name),
    );

    expect(unsupportedExports).toEqual([]);
  });

  it("renders the standard node body from route data", () => {
    const standardNode = createNode({ id: "route-node", title: "Route node", level: 2 });
    const NodeGridPage = nodeGridPage.default;

    useParamsMock.mockReturnValue({ nodeId: standardNode.id });
    useNodeMock.mockReturnValue(standardNode);

    render(
      <GridRuntime>
        <NodeGridPage />
      </GridRuntime>,
    );

    expect(screen.getByRole("heading", { name: standardNode.title })).toHaveClass(
      "sr-only",
    );
    expect(screen.getByTestId("grid-view")).toHaveAttribute("data-level", "3");
    expect(screen.getByTestId("grid-view")).toHaveAttribute(
      "data-parent-id",
      standardNode.id,
    );
  });

  beforeEach(() => {
    useRoutedNodeMock.mockReset();
    searchParamsMock.current = new URLSearchParams();
    useQuickCaptureStore.setState({ activeOverlay: null });
    getDataStoreMock.mockResolvedValue({
      getArchivedItems: vi.fn().mockResolvedValue({ nodes: [], bits: [] }),
      getAllActiveNodes: vi
        .fn()
        .mockResolvedValue([
          createNode({ id: "inbox-node", title: "Inbox", systemRole: "inbox", hiddenFromGrid: true }),
        ]),
      getAllActiveBits: vi.fn().mockResolvedValue([]),
    });
    createNodeDialogSubmission.current = {
      title: "  New node  ",
      icon: "Folder",
      colorHex: "#ff0000",
      deadline: null,
      deadlineAllDay: false,
    };
    createBitDialogSubmission.current = {
      title: "  New bit  ",
      icon: "Box",
      deadline: null,
      deadlineAllDay: false,
      priority: "high",
      description: "Bit description",
      parentId: undefined,
      parentTitle: undefined,
    };
    useToastAnchorStore.getState().reset();
    vi.stubGlobal(
      "ResizeObserver",
      class ResizeObserver {
        constructor(private readonly callback: ResizeObserverCallback) {}

        disconnect() {}

        observe() {
          this.callback([], this);
        }

        unobserve() {}
      },
    );
    vi.spyOn(HTMLElement.prototype, "getBoundingClientRect").mockImplementation(function (
      this: HTMLElement,
    ) {
      if (this instanceof HTMLDivElement && this.dataset.testid === "breadcrumbs") {
        return createRect(12, 12, 90, 50);
      }

      if (
        this instanceof HTMLDivElement &&
        typeof this.className === "string" &&
        this.className.includes("h-full overflow-x-hidden")
      ) {
        return createRect(0, 0, 1936, 964);
      }

      return createRect(0, 0, 0, 0);
    });
    useDndMock.mockReturnValue({
      sensors: [],
      handleDragStart: vi.fn(),
      handleDragEnd: vi.fn(),
      handleDragOver: vi.fn(),
      handleConflictUpdateParent: vi.fn(),
      handleConflictKeepChild: vi.fn(),
      handleNodeMoveConfirm: vi.fn(),
      handleNodeMoveCancel: vi.fn(),
      handleAncestorMoveConfirm: vi.fn(),
      handleAncestorMoveCancel: vi.fn(),
      activeItem: null,
      overTargetId: null,
      conflictState: {
        open: false,
        parentBitId: null,
        parentDeadline: Date.now(),
        parentDeadlineAllDay: false,
        pendingChunkId: null,
        pendingTimestamp: null,
      },
      pendingNodeMove: null,
      pendingAncestorMove: null,
    });
  });

  afterEach(() => {
    cleanup();
    vi.clearAllMocks();
    vi.unstubAllGlobals();
  });

  it("creates a root node from sidebar add", async () => {
    const { findNearestEmptyCell } = await import("@/lib/utils/bfs");

    useParamsMock.mockReturnValue({});
    useNodeMock.mockReturnValue(null);
    getGridOccupancyMock.mockResolvedValue(new Set(["0,0"]));
    createNodeMock.mockResolvedValue(createNode({ id: "created-root" }));

    render(
      <GridRuntime>
        <RuntimeProbe />
      </GridRuntime>,
    );

    // L0 has no breadcrumb; Home alone is the way back.
    expect(screen.queryByTestId("breadcrumbs")).not.toBeInTheDocument();
    expect(screen.getByLabelText("sidebar-home")).toHaveAttribute("data-reveal", "false");
    expect(screen.getByTestId("display-level")).toHaveAttribute("data-level", "0");
    expect(screen.getByLabelText("add-at-cell").parentElement?.parentElement).toHaveClass(
      "h-full",
      "overflow-y-auto",
      "overflow-x-hidden",
    );

    expect(screen.getByLabelText("sidebar-add")).toHaveAttribute("data-active", "false");
    fireEvent.click(screen.getByLabelText("sidebar-add"));
    expect(screen.getByLabelText("sidebar-add")).toHaveAttribute("data-active", "true");
    expect(screen.getByTestId("entry-surface")).toHaveAttribute(
      "data-can-create-node",
      "true",
    );
    fireEvent.click(screen.getByLabelText("entry-create-node"));
    fireEvent.click(screen.getByLabelText("submit-node"));

    await waitFor(() => {
      expect(createNodeMock).toHaveBeenCalledWith({
        title: "New node",
        color: "hsl(0, 100%, 50%)",
        icon: "Folder",
        deadline: null,
        deadlineAllDay: false,
        parentId: null,
        level: 0,
        x: 1,
        y: 0,
      }, { report: false });
    });
    expect(getGridOccupancyMock).toHaveBeenCalledWith(null);
    expect(vi.mocked(findNearestEmptyCell)).not.toHaveBeenCalled();
  });

  it("moves a card dropped on the sidebar's target to Trash at once, with no dialog (Phase 60)", async () => {
    useParamsMock.mockReturnValue({});
    useNodeMock.mockReturnValue(null);
    const item = { id: "bit-1", type: "bit" };
    useDndMock.mockReturnValue({
      sensors: [],
      activeItem: null,
      handleDragStart: vi.fn(),
      handleDragEnd: vi.fn(async () => item),
      handleDragOver: vi.fn(),
      pendingNodeMove: null,
      pendingAncestorMove: null,
    });
    render(
      <GridRuntime>
        <RuntimeProbe />
      </GridRuntime>,
    );

    await act(async () => {
      await dndContextProps.current?.onDragEnd?.({ active: { id: "draggable-bit-1" } });
    });

    expect(moveToTrashMock).toHaveBeenCalledWith(item);
    expect(screen.queryByRole("alertdialog")).not.toBeInTheDocument();
  });

  it("renders TriageWorkspace for Inbox system nodes without escaping the shell", () => {
    const inboxNode = createNode({ id: "inbox-node", systemRole: "inbox" });

    useParamsMock.mockReturnValue({ nodeId: inboxNode.id });
    useNodeMock.mockReturnValue(inboxNode);

    render(
      <GridRuntime>
        <div data-testid="standard-children">Standard grid</div>
      </GridRuntime>,
    );

    expect(screen.getByTestId("triage-workspace")).toBeInTheDocument();
    expect(screen.queryByTestId("standard-children")).not.toBeInTheDocument();
    expect(screen.getByLabelText("sidebar-add")).toBeInTheDocument();
    expect(screen.queryByTestId("breadcrumbs")).not.toBeInTheDocument();
    expect(screen.getByTestId("edit-mode-overlay")).toBeInTheDocument();
  });

  it.each(["inbox", "archive_view"] as const)(
    "keeps the %s system-node page body empty so GridRuntime is the sole dispatch owner",
    (systemRole) => {
      const systemNode = createNode({ id: `${systemRole}-node`, systemRole });

      const { container } = render(
        <NodeGridBody node={systemNode} nodeId={systemNode.id} />,
      );

      expect(container).toBeEmptyDOMElement();
    },
  );

  it("renders children normally for standard grid nodes", () => {
    const standardNode = createNode({ id: "standard-node", systemRole: null });

    useParamsMock.mockReturnValue({ nodeId: standardNode.id });
    useNodeMock.mockReturnValue(standardNode);

    render(
      <GridRuntime>
        <div data-testid="standard-children">Standard grid</div>
      </GridRuntime>,
    );

    expect(screen.queryByTestId("triage-workspace")).not.toBeInTheDocument();
    expect(screen.getByTestId("standard-children")).toBeInTheDocument();
    expect(screen.getByLabelText("sidebar-add")).toBeInTheDocument();
    expect(screen.getByTestId("breadcrumbs")).toBeInTheDocument();
    expect(screen.getByTestId("edit-mode-overlay")).toBeInTheDocument();
  });

  it("dispatches archive_view system nodes to ArchiveView surface", () => {
    const archiveNode = createNode({ id: "archive-node", systemRole: "archive_view" });

    useParamsMock.mockReturnValue({ nodeId: archiveNode.id });
    useNodeMock.mockReturnValue(archiveNode);

    render(
      <GridRuntime>
        <div data-testid="standard-children">Standard grid</div>
      </GridRuntime>,
    );

    expect(screen.queryByTestId("triage-workspace")).not.toBeInTheDocument();
    expect(screen.queryByTestId("standard-children")).not.toBeInTheDocument();
    expect(screen.getByTestId("archive-view")).toBeInTheDocument();
  });

  it("renders children on non-node grid routes such as Search, Calendar entry points, and Trash links", () => {
    useParamsMock.mockReturnValue({});
    useNodeMock.mockReturnValue(null);

    render(
      <GridRuntime>
        <div data-testid="standard-children">Standard grid</div>
      </GridRuntime>,
    );

    expect(screen.queryByTestId("triage-workspace")).not.toBeInTheDocument();
    expect(screen.getByTestId("standard-children")).toBeInTheDocument();
  });

  it("moves quick capture state to Scratch from the entry surface", async () => {
    useParamsMock.mockReturnValue({});
    useNodeMock.mockReturnValue(null);

    render(
      <GridRuntime>
        <RuntimeProbe />
      </GridRuntime>,
    );

    fireEvent.click(screen.getByLabelText("sidebar-add"));
    fireEvent.click(screen.getByLabelText("entry-scratch"));

    expect(screen.queryByTestId("entry-surface")).not.toBeInTheDocument();
    expect(useQuickCaptureStore.getState().activeOverlay).toBe("scratch");
  });

  describe("a create the server refuses inside the Node dialog", () => {
    async function openNodeDialogAndSubmit() {
      useParamsMock.mockReturnValue({});
      useNodeMock.mockReturnValue(null);
      getGridOccupancyMock.mockResolvedValue(new Set(["0,0"]));
      render(
        <GridRuntime>
          <RuntimeProbe />
        </GridRuntime>,
      );
      fireEvent.click(screen.getByLabelText("sidebar-add"));
      fireEvent.click(screen.getByLabelText("entry-create-node"));
      fireEvent.click(screen.getByLabelText("submit-node"));
    }

    it("names the account limit inline", async () => {
      createNodeMock.mockRejectedValue(
        new WriteRejectedError("account_limit", { code: "account_limit", table: "nodes", limit: 100 }),
      );
      await openNodeDialogAndSubmit();
      expect(await screen.findByRole("alert")).toHaveTextContent("This account has reached its limit of 100 Nodes.");
    });

    it("gives any other refusal the try-again line with the typed title", async () => {
      createNodeMock.mockRejectedValue(new WriteRejectedError("cell_taken", { code: "cell_taken" }));
      await openNodeDialogAndSubmit();
      expect(await screen.findByRole("alert")).toHaveTextContent("Couldn't create “New node”. Try again.");
    });

    it("closes the dialog when an unknown outcome turns out to have been kept", async () => {
      createNodeMock.mockRejectedValue(new WriteOutcomeUnknownError(true));
      await openNodeDialogAndSubmit();
      await waitFor(() => expect(screen.queryByLabelText("submit-node")).not.toBeInTheDocument());
      expect(screen.queryByRole("alert")).not.toBeInTheDocument();
    });

    it("shows the line when the unknown outcome was rolled back", async () => {
      createNodeMock.mockRejectedValue(new WriteOutcomeUnknownError(false));
      await openNodeDialogAndSubmit();
      expect(await screen.findByRole("alert")).toHaveTextContent("Couldn't create “New node”. Try again.");
    });
  });

  describe("a create from the Inbox or Archive page goes outside a Grid (R23)", () => {
    const systemNodes = {
      inbox: createNode({ id: "inbox-node", title: "Inbox", systemRole: "inbox", deadline: 1_000 }),
      archive_view: createNode({ id: "archive-node", title: "Archive", systemRole: "archive_view", deadline: 1_000 }),
    } as const;

    async function renderSystemPage(systemRole: keyof typeof systemNodes, occupied: Set<string>) {
      const systemNode = systemNodes[systemRole];
      useParamsMock.mockReturnValue({ nodeId: systemNode.id });
      useNodeMock.mockReturnValue(systemNode);
      getGridOccupancyMock.mockResolvedValue(occupied);
      render(
        <GridRuntime>
          <RuntimeProbe />
        </GridRuntime>,
      );
      fireEvent.click(screen.getByLabelText("sidebar-add"));
    }

    it.each(["inbox", "archive_view"] as const)(
      "on the %s page, Add Node creates on Home with L0's fields and no parent-deadline check",
      async (systemRole) => {
        createNodeMock.mockResolvedValue(createNode({ id: "created" }));
        // Later than the system Node's deadline: L0 has no parent deadline to exceed.
        createNodeDialogSubmission.current = { ...createNodeDialogSubmission.current, deadline: 5_000 };
        await renderSystemPage(systemRole, new Set(["0,0"]));
        fireEvent.click(screen.getByLabelText("entry-create-node"));

        expect(screen.getByTestId("create-node-dialog")).toHaveAttribute("data-level", "0");
        fireEvent.click(screen.getByLabelText("submit-node"));

        await waitFor(() => {
          expect(createNodeMock).toHaveBeenCalledWith(
            expect.objectContaining({ title: "New node", parentId: null, level: 0, x: 1, y: 0 }),
            { report: false },
          );
        });
        expect(getGridOccupancyMock).toHaveBeenCalledWith(null);
        expect(screen.queryByRole("alert")).not.toBeInTheDocument();
      },
    );

    it.each(["inbox", "archive_view"] as const)(
      "on the %s page, a full Home names Home in the Node dialog",
      async (systemRole) => {
        await renderSystemPage(systemRole, fullGrid());
        fireEvent.click(screen.getByLabelText("entry-create-node"));
        fireEvent.click(screen.getByLabelText("submit-node"));

        expect(await screen.findByRole("alert")).toHaveTextContent(
          "“Home” has no empty cell. Move or delete an item to make room.",
        );
        expect(createNodeMock).not.toHaveBeenCalled();
      },
    );

    it("names Home when the server says the target can't hold the Node", async () => {
      createNodeMock.mockRejectedValue(new WriteRejectedError("invalid_target", { code: "invalid_target" }));
      await renderSystemPage("archive_view", new Set(["0,0"]));
      fireEvent.click(screen.getByLabelText("entry-create-node"));
      fireEvent.click(screen.getByLabelText("submit-node"));

      expect(await screen.findByRole("alert")).toHaveTextContent("Couldn't create “New node”. “Home” can't hold it.");
    });

    it.each(["inbox", "archive_view"] as const)(
      "on the %s page, Add Bit asks for a parent with none preselected and creates under the chosen one",
      async (systemRole) => {
        createBitMock.mockResolvedValue({ id: "created-bit" });
        createBitDialogSubmission.current = {
          ...createBitDialogSubmission.current,
          parentId: "work",
          parentTitle: "Work",
        };
        await renderSystemPage(systemRole, new Set(["0,0"]));
        fireEvent.click(screen.getByLabelText("entry-create-bit"));

        const dialog = screen.getByLabelText("submit-bit");
        expect(dialog).toHaveAttribute("data-require-parent", "true");
        expect(dialog).toHaveAttribute("data-default-parent-id", "");
        fireEvent.click(dialog);

        await waitFor(() => {
          expect(createBitMock).toHaveBeenCalledWith(
            expect.objectContaining({ title: "New bit", parentId: "work", x: 9, y: 0 }),
            { report: false },
          );
        });
        expect(getGridOccupancyMock).toHaveBeenCalledWith("work");
      },
    );

    it("never creates a Bit under the system Node when no parent was chosen", async () => {
      createBitDialogSubmission.current = { ...createBitDialogSubmission.current, parentId: null, parentTitle: null };
      await renderSystemPage("inbox", new Set(["0,0"]));
      fireEvent.click(screen.getByLabelText("entry-create-bit"));
      fireEvent.click(screen.getByLabelText("submit-bit"));

      await waitFor(() => {
        expect(screen.getByLabelText("submit-bit")).toHaveAttribute(
          "data-error",
          "A parent node is required to create a bit.",
        );
      });
      expect(createBitMock).not.toHaveBeenCalled();
    });

    it("names the chosen parent, never the Inbox, when it is full or refuses the Bit", async () => {
      createBitDialogSubmission.current = {
        ...createBitDialogSubmission.current,
        parentId: "work",
        parentTitle: "Work",
      };
      await renderSystemPage("inbox", fullGrid());
      fireEvent.click(screen.getByLabelText("entry-create-bit"));
      fireEvent.click(screen.getByLabelText("submit-bit"));

      await waitFor(() => {
        expect(screen.getByLabelText("submit-bit")).toHaveAttribute(
          "data-error",
          "“Work” has no empty cell. Move or delete an item to make room.",
        );
      });

      getGridOccupancyMock.mockResolvedValue(new Set());
      createBitMock.mockRejectedValue(new WriteRejectedError("parent_inactive", { code: "parent_inactive" }));
      fireEvent.click(screen.getByLabelText("submit-bit"));

      await waitFor(() => {
        expect(screen.getByLabelText("submit-bit")).toHaveAttribute(
          "data-error",
          "Couldn't create “New bit”. “Work” can't hold it.",
        );
      });
    });

    it("creates nothing while the routed Node is still being read", async () => {
      useParamsMock.mockReturnValue({ nodeId: "pending-node" });
      useNodeMock.mockReturnValue(null);
      useRoutedNodeMock.mockReturnValue({ status: "pending", node: null });
      render(
        <GridRuntime>
          <RuntimeProbe />
        </GridRuntime>,
      );
      fireEvent.click(screen.getByLabelText("sidebar-add"));
      fireEvent.click(screen.getByLabelText("entry-create-bit"));

      const dialog = screen.getByLabelText("submit-bit");
      expect(dialog).toHaveAttribute("data-require-parent", "false");
      expect(dialog).toHaveAttribute("data-default-parent-id", "");
      fireEvent.click(dialog);

      await waitFor(() => {
        expect(screen.getByLabelText("submit-bit")).toHaveAttribute("data-error", "Unable to find parent node.");
      });
      expect(createBitMock).not.toHaveBeenCalled();
      expect(getGridOccupancyMock).not.toHaveBeenCalled();
    });
  });

  it("uses chooser and cell placement when creating a child node inside a non-leaf grid", async () => {
    const { findNearestEmptyCell } = await import("@/lib/utils/bfs");
    const parentNode = createNode({
      id: "parent-node",
      level: 0,
      color: "hsl(140, 70%, 45%)",
    });

    useParamsMock.mockReturnValue({ nodeId: parentNode.id });
    useNodeMock.mockReturnValue(parentNode);
    getGridOccupancyMock.mockResolvedValue(new Set(["1,1"]));
    createNodeMock.mockResolvedValue(createNode({ id: "child-node", parentId: parentNode.id }));
    vi.mocked(findNearestEmptyCell).mockReturnValue({ x: 5, y: 6 });

    render(
      <GridRuntime>
        <RuntimeProbe />
      </GridRuntime>,
    );

    expect(screen.getByTestId("display-level")).toHaveAttribute("data-level", "1");
    expect(screen.getByTestId("breadcrumbs")).toHaveTextContent(parentNode.id);

    fireEvent.click(screen.getByLabelText("add-at-cell"));
    fireEvent.click(screen.getByLabelText("choose-node"));
    fireEvent.click(screen.getByLabelText("submit-node"));

    await waitFor(() => {
      expect(createNodeMock).toHaveBeenCalledWith({
        title: "New node",
        color: "hsl(0, 100%, 50%)",
        icon: "Folder",
        deadline: null,
        deadlineAllDay: false,
        parentId: parentNode.id,
        level: 1,
        x: 5,
        y: 6,
      }, { report: false });
    });
    expect(vi.mocked(findNearestEmptyCell)).toHaveBeenCalledWith(
      new Set(["1,1"]),
      4,
      3,
    );
  });

  it("keeps the clicked cell for a Bit created from an edit-mode empty cell on a leaf grid", async () => {
    const { findNearestEmptyCell } = await import("@/lib/utils/bfs");
    const leafNode = createNode({ id: "leaf-node", level: 2 });

    useParamsMock.mockReturnValue({ nodeId: leafNode.id });
    useNodeMock.mockReturnValue(leafNode);
    getGridOccupancyMock.mockResolvedValue(new Set(["1,1"]));
    vi.mocked(findNearestEmptyCell).mockReturnValue({ x: 5, y: 6 });
    createBitMock.mockResolvedValue({ id: "created-bit", parentId: leafNode.id, x: 5, y: 6 });

    render(
      <GridRuntime>
        <RuntimeProbe />
      </GridRuntime>,
    );

    fireEvent.click(screen.getByLabelText("add-at-cell"));
    fireEvent.click(screen.getByLabelText("submit-bit"));

    await waitFor(() => {
      expect(createBitMock).toHaveBeenCalledWith(
        expect.objectContaining({ parentId: "leaf-node", x: 5, y: 6 }),
        { report: false },
      );
    });
    expect(vi.mocked(findNearestEmptyCell)).toHaveBeenCalledWith(
      new Set(["1,1"]),
      4,
      3,
    );
  });

  it("passes create-node deadline values through to createNode", async () => {
    const { findNearestEmptyCell } = await import("@/lib/utils/bfs");
    const parentNode = createNode({
      id: "parent-node",
      level: 0,
      deadline: new Date(2026, 3, 30, 0, 0).getTime(),
      deadlineAllDay: true,
    });
    const childDeadline = new Date(2026, 3, 24, 9, 30).getTime();

    createNodeDialogSubmission.current = {
      title: "  New node  ",
      icon: "Folder",
      colorHex: "#ff0000",
      deadline: childDeadline,
      deadlineAllDay: false,
    };
    useParamsMock.mockReturnValue({ nodeId: parentNode.id });
    useNodeMock.mockReturnValue(parentNode);
    getGridOccupancyMock.mockResolvedValue(new Set(["2,2"]));
    createNodeMock.mockResolvedValue(createNode({ id: "child-node", parentId: parentNode.id }));
    vi.mocked(findNearestEmptyCell).mockReturnValue({ x: 6, y: 4 });

    render(
      <GridRuntime>
        <RuntimeProbe />
      </GridRuntime>,
    );

    fireEvent.click(screen.getByLabelText("add-at-cell"));
    fireEvent.click(screen.getByLabelText("choose-node"));
    fireEvent.click(screen.getByLabelText("submit-node"));

    await waitFor(() => {
      expect(createNodeMock).toHaveBeenCalledWith({
        title: "New node",
        color: "hsl(0, 100%, 50%)",
        icon: "Folder",
        deadline: childDeadline,
        deadlineAllDay: false,
        parentId: parentNode.id,
        level: 1,
        x: 6,
        y: 4,
      }, { report: false });
    });
  });

  it("blocks child node creation when the deadline exceeds the parent deadline", async () => {
    const parentNode = createNode({
      id: "parent-node",
      level: 0,
      deadline: new Date(2026, 3, 20, 0, 0).getTime(),
      deadlineAllDay: true,
    });

    createNodeDialogSubmission.current = {
      title: "  New node  ",
      icon: "Folder",
      colorHex: "#ff0000",
      deadline: new Date(2026, 3, 21, 10, 0).getTime(),
      deadlineAllDay: false,
    };
    useParamsMock.mockReturnValue({ nodeId: parentNode.id });
    useNodeMock.mockReturnValue(parentNode);

    render(
      <GridRuntime>
        <RuntimeProbe />
      </GridRuntime>,
    );

    fireEvent.click(screen.getByLabelText("add-at-cell"));
    fireEvent.click(screen.getByLabelText("choose-node"));
    fireEvent.click(screen.getByLabelText("submit-node"));

    expect(createNodeMock).not.toHaveBeenCalled();
    expect(getGridOccupancyMock).not.toHaveBeenCalled();
    expect(screen.getByRole("alert")).toHaveTextContent(
      "Node deadline cannot exceed parent deadline.",
    );
  });

  it("creates a bit directly on leaf grids in the right half", async () => {
    const { findNearestEmptyCell } = await import("@/lib/utils/bfs");
    const leafNode = createNode({ id: "leaf-node", level: 2 });

    useParamsMock.mockReturnValue({ nodeId: leafNode.id });
    useNodeMock.mockReturnValue(leafNode);
    getGridOccupancyMock.mockResolvedValue(new Set(["9,0", "10,0"]));
    createBitMock.mockResolvedValue({
      id: "created-bit",
      title: "New bit",
      description: "Bit description",
      icon: "Box",
      deadline: null,
      deadlineAllDay: false,
      priority: "high",
      status: "active",
      mtime: 1,
      createdAt: 1,
      parentId: leafNode.id,
      x: 11,
      y: 0,
      deletedAt: null,
    });

    render(
      <GridRuntime>
        <RuntimeProbe />
      </GridRuntime>,
    );

    expect(screen.getByTestId("display-level")).toHaveAttribute("data-level", "3");

    fireEvent.click(screen.getByLabelText("sidebar-add"));
    expect(screen.getByTestId("entry-surface")).toHaveAttribute(
      "data-can-create-node",
      "false",
    );
    expect(screen.queryByLabelText("entry-create-node")).not.toBeInTheDocument();
    fireEvent.click(screen.getByLabelText("entry-create-bit"));
    fireEvent.click(screen.getByLabelText("submit-bit"));

    await waitFor(() => {
      expect(createBitMock).toHaveBeenCalledWith({
        title: "New bit",
        description: "Bit description",
        icon: "Box",
        deadline: null,
        deadlineAllDay: false,
        priority: "high",
        parentId: leafNode.id,
        x: 11,
        y: 0,
      }, { report: false });
    });
    expect(vi.mocked(findNearestEmptyCell)).not.toHaveBeenCalled();
  });

  it("creates a root-level bit using the dialog parent selector", async () => {
    useParamsMock.mockReturnValue({});
    useNodeMock.mockReturnValue(null);
    getGridOccupancyMock.mockResolvedValue(new Set(["9,0"]));
    createBitDialogSubmission.current = {
      title: "  Root bit  ",
      icon: "Box",
      deadline: null,
      deadlineAllDay: false,
      priority: "mid",
      description: "Root bit description",
      parentId: "selected-parent",
      parentTitle: undefined,
    };
    createBitMock.mockResolvedValue({
      id: "created-root-bit",
      title: "Root bit",
      description: "Root bit description",
      icon: "Box",
      deadline: null,
      deadlineAllDay: false,
      priority: "mid",
      status: "active",
      mtime: 1,
      createdAt: 1,
      parentId: "selected-parent",
      x: 10,
      y: 0,
      deletedAt: null,
    });

    render(
      <GridRuntime>
        <RuntimeProbe />
      </GridRuntime>,
    );

    fireEvent.click(screen.getByLabelText("sidebar-add"));
    fireEvent.click(screen.getByLabelText("entry-create-bit"));

    expect(screen.getByLabelText("submit-bit")).toHaveAttribute(
      "data-require-parent",
      "true",
    );
    expect(screen.getByLabelText("submit-bit")).toHaveAttribute(
      "data-default-parent-id",
      "",
    );

    fireEvent.click(screen.getByLabelText("submit-bit"));

    await waitFor(() => {
      expect(createBitMock).toHaveBeenCalledWith({
        title: "Root bit",
        description: "Root bit description",
        icon: "Box",
        deadline: null,
        deadlineAllDay: false,
        priority: "mid",
        parentId: "selected-parent",
        x: 10,
        y: 0,
      }, { report: false });
    });
    expect(getGridOccupancyMock).toHaveBeenCalledWith("selected-parent");
    const { findNearestEmptyCell } = await import("@/lib/utils/bfs");
    expect(vi.mocked(findNearestEmptyCell)).not.toHaveBeenCalled();
  });

  it("blocks bit creation when the current grid node is missing", async () => {
    useParamsMock.mockReturnValue({ nodeId: "missing-node" });
    useNodeMock.mockReturnValue(null);
    createBitDialogSubmission.current = {
      title: "Orphan bit",
      icon: "Box",
      deadline: null,
      deadlineAllDay: false,
      priority: "low",
      description: "Should not be created",
      parentId: null,
      parentTitle: undefined,
    };

    render(
      <GridRuntime>
        <RuntimeProbe />
      </GridRuntime>,
    );

    fireEvent.click(screen.getByLabelText("sidebar-add"));
    fireEvent.click(screen.getByLabelText("entry-create-bit"));
    fireEvent.click(screen.getByLabelText("submit-bit"));

    await waitFor(() => {
      expect(screen.getByLabelText("submit-bit")).toHaveAttribute(
        "data-error",
        "Unable to find parent node.",
      );
    });
    expect(createBitMock).not.toHaveBeenCalled();
    expect(getGridOccupancyMock).not.toHaveBeenCalled();
  });

  it("clips the grid scroll wrapper while a drag is active", () => {
    useParamsMock.mockReturnValue({});
    useNodeMock.mockReturnValue(null);

    useDndMock.mockReturnValue({
      sensors: [],
      handleDragStart: vi.fn(),
      handleDragEnd: vi.fn(),
      handleDragOver: vi.fn(),
      handleConflictUpdateParent: vi.fn(),
      handleConflictKeepChild: vi.fn(),
      handleNodeMoveConfirm: vi.fn(),
      handleNodeMoveCancel: vi.fn(),
      handleAncestorMoveConfirm: vi.fn(),
      handleAncestorMoveCancel: vi.fn(),
      activeItem: {
        id: "bit-1",
        type: "bit",
        title: "Ship launch",
      },
      overTargetId: null,
      conflictState: {
        open: false,
        parentBitId: null,
        parentDeadline: Date.now(),
        parentDeadlineAllDay: false,
        pendingChunkId: null,
        pendingTimestamp: null,
      },
      pendingNodeMove: null,
      pendingAncestorMove: null,
    });

    render(
      <GridRuntime>
        <RuntimeProbe />
      </GridRuntime>,
    );

    const scrollWrapper = screen.getByLabelText("add-at-cell").parentElement?.parentElement;
    expect(scrollWrapper).toHaveAttribute("data-dragging", "true");
    expect(scrollWrapper).toHaveClass("overflow-hidden");
    expect(scrollWrapper).not.toHaveClass("overflow-y-auto");
  });

  it("opens the Add flow for a top-left cell like any other cell", () => {
    useParamsMock.mockReturnValue({});
    useNodeMock.mockReturnValue(null);

    render(
      <GridRuntime>
        <RuntimeProbe />
      </GridRuntime>,
    );

    fireEvent.click(screen.getByLabelText("add-at-top-left-cell"));

    expect(
      screen.queryByLabelText("submit-node") ?? screen.queryByTestId("create-item-chooser"),
    ).toBeInTheDocument();
  });

  it("shows a move confirmation dialog when a pending node move exists", () => {
    useParamsMock.mockReturnValue({});
    useNodeMock.mockReturnValue(null);

    const handleNodeMoveConfirm = vi.fn();
    const handleNodeMoveCancel = vi.fn();

    useDndMock.mockReturnValue({
      sensors: [],
      handleDragStart: vi.fn(),
      handleDragEnd: vi.fn(),
      handleDragOver: vi.fn(),
      handleConflictUpdateParent: vi.fn(),
      handleConflictKeepChild: vi.fn(),
      handleNodeMoveConfirm,
      handleNodeMoveCancel,
      handleAncestorMoveConfirm: vi.fn(),
      handleAncestorMoveCancel: vi.fn(),
      activeItem: null,
      overTargetId: null,
      conflictState: {
        open: false,
        parentBitId: null,
        parentDeadline: Date.now(),
        parentDeadlineAllDay: false,
        pendingChunkId: null,
        pendingTimestamp: null,
      },
      pendingNodeMove: {
        itemId: "node-1",
        itemType: "node",
        itemTitle: "Roadmap",
        targetNodeId: "node-2",
        targetNodeTitle: "Q2",
      },
      pendingAncestorMove: null,
    });

    render(
      <GridRuntime>
        <RuntimeProbe />
      </GridRuntime>,
    );

    expect(screen.getByText("Move into 'Q2'?")).toBeInTheDocument();
    expect(screen.getByText("'Roadmap' will be moved into this node.")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Move" }));
    expect(handleNodeMoveConfirm).toHaveBeenCalledTimes(1);

    fireEvent.click(screen.getByRole("button", { name: "Cancel" }));
    expect(handleNodeMoveCancel).toHaveBeenCalledTimes(1);
  });

  it.each(["pendingNodeMove", "pendingAncestorMove"])("gives the focus to the Grid's stop when the moved card is gone: %s", async (pending) => {
    const dnd = {
      sensors: [], activeItem: null, handleDragStart: vi.fn(), handleDragEnd: vi.fn(), handleDragOver: vi.fn(), handleNodeMoveConfirm: vi.fn(),
      handleNodeMoveCancel: vi.fn(), handleAncestorMoveConfirm: vi.fn(), handleAncestorMoveCancel: vi.fn(), pendingNodeMove: null, pendingAncestorMove: null,
    };
    const page = (card: boolean) => (
      <GridRuntime>
        {card ? <button type="button">card</button> : null}
        <div data-grid-stop="" data-testid="cell" tabIndex={0} />
      </GridRuntime>
    );
    useDndMock.mockReturnValue(dnd);
    const { rerender } = render(page(true));
    act(() => screen.getByRole("button", { name: "card" }).focus());
    await act(async () => void (await dndContextProps.current?.onDragEnd?.({})));
    useDndMock.mockReturnValue({ ...dnd, [pending]: { itemTitle: "A", targetNodeTitle: "B" } });
    rerender(page(true));
    expect(screen.getByRole("dialog")).toBeInTheDocument();
    rerender(page(false));
    useDndMock.mockReturnValue(dnd);
    rerender(page(false));
    await waitFor(() => expect(screen.getByTestId("cell")).toHaveFocus());
  });

  describe("full-Grid create", () => {
    async function mockFullGrid() {
      const { findNearestEmptyCell } = await import("@/lib/utils/bfs");

      getGridOccupancyMock.mockResolvedValue(fullGrid());
      vi.mocked(findNearestEmptyCell).mockReturnValue(null);
    }

    const NO_ROOM = "Move or delete an item to make room.";

    it("keeps the Node dialog open with the reason for Home at L0, without a toast", async () => {
      await mockFullGrid();
      useParamsMock.mockReturnValue({});
      useNodeMock.mockReturnValue(null);

      render(
        <GridRuntime>
          <RuntimeProbe />
        </GridRuntime>,
      );

      fireEvent.click(screen.getByLabelText("sidebar-add"));
      fireEvent.click(screen.getByLabelText("entry-create-node"));
      fireEvent.click(screen.getByLabelText("submit-node"));

      expect(await screen.findByRole("alert")).toHaveTextContent(
        `“Home” has no empty cell. ${NO_ROOM}`,
      );
      expect(screen.getByLabelText("submit-node")).toBeInTheDocument();
      expect(createNodeMock).not.toHaveBeenCalled();
      expect(toastErrorMock).not.toHaveBeenCalled();
      expect(toastMock).not.toHaveBeenCalled();
    });

    it("keeps the Node dialog open with the current Node's title inside a Node", async () => {
      await mockFullGrid();
      const parentNode = createNode({ id: "parent-node", title: "Roadmap", level: 0 });
      useParamsMock.mockReturnValue({ nodeId: parentNode.id });
      useNodeMock.mockReturnValue(parentNode);

      render(
        <GridRuntime>
          <RuntimeProbe />
        </GridRuntime>,
      );

      fireEvent.click(screen.getByLabelText("add-at-cell"));
      fireEvent.click(screen.getByLabelText("choose-node"));
      fireEvent.click(screen.getByLabelText("submit-node"));

      expect(await screen.findByRole("alert")).toHaveTextContent(
        `“Roadmap” has no empty cell. ${NO_ROOM}`,
      );
      expect(screen.getByLabelText("submit-node")).toBeInTheDocument();
      expect(createNodeMock).not.toHaveBeenCalled();
      expect(toastErrorMock).not.toHaveBeenCalled();
    });

    it("keeps the Bit dialog open with the current Node's title on a leaf Grid", async () => {
      await mockFullGrid();
      const leafNode = createNode({ id: "leaf-node", title: "Sprint 4", level: 2 });
      useParamsMock.mockReturnValue({ nodeId: leafNode.id });
      useNodeMock.mockReturnValue(leafNode);

      render(
        <GridRuntime>
          <RuntimeProbe />
        </GridRuntime>,
      );

      fireEvent.click(screen.getByLabelText("sidebar-add"));
      fireEvent.click(screen.getByLabelText("entry-create-bit"));
      fireEvent.click(screen.getByLabelText("submit-bit"));

      await waitFor(() => {
        expect(screen.getByLabelText("submit-bit")).toHaveAttribute(
          "data-error",
          `“Sprint 4” has no empty cell. ${NO_ROOM}`,
        );
      });
      expect(createBitMock).not.toHaveBeenCalled();
      expect(toastErrorMock).not.toHaveBeenCalled();
    });

    it("names the chosen parent when a Bit is created from L0 into a full parent", async () => {
      await mockFullGrid();
      useParamsMock.mockReturnValue({});
      useNodeMock.mockReturnValue(null);
      createBitDialogSubmission.current = {
        ...createBitDialogSubmission.current,
        parentId: "selected-parent",
        parentTitle: "Projects",
      };

      render(
        <GridRuntime>
          <RuntimeProbe />
        </GridRuntime>,
      );

      fireEvent.click(screen.getByLabelText("sidebar-add"));
      fireEvent.click(screen.getByLabelText("entry-create-bit"));
      fireEvent.click(screen.getByLabelText("submit-bit"));

      await waitFor(() => {
        expect(screen.getByLabelText("submit-bit")).toHaveAttribute(
          "data-error",
          `“Projects” has no empty cell. ${NO_ROOM}`,
        );
      });
      expect(getGridOccupancyMock).toHaveBeenCalledWith("selected-parent");
      expect(createBitMock).not.toHaveBeenCalled();
      expect(toastErrorMock).not.toHaveBeenCalled();
    });

    it("does not guess a name when the chosen parent's title is unknown", async () => {
      await mockFullGrid();
      useParamsMock.mockReturnValue({});
      useNodeMock.mockReturnValue(null);
      createBitDialogSubmission.current = {
        ...createBitDialogSubmission.current,
        parentId: "selected-parent",
        parentTitle: null,
      };

      render(
        <GridRuntime>
          <RuntimeProbe />
        </GridRuntime>,
      );

      fireEvent.click(screen.getByLabelText("sidebar-add"));
      fireEvent.click(screen.getByLabelText("entry-create-bit"));
      fireEvent.click(screen.getByLabelText("submit-bit"));

      await waitFor(() => {
        expect(screen.getByLabelText("submit-bit")).toHaveAttribute(
          "data-error",
          "Unable to find parent node.",
        );
      });
      expect(toastErrorMock).not.toHaveBeenCalled();
    });

    it("clears the reason when the dialog is submitted again with room", async () => {
      getGridOccupancyMock.mockResolvedValueOnce(fullGrid());
      getGridOccupancyMock.mockResolvedValueOnce(new Set());
      createNodeMock.mockResolvedValue(createNode({ id: "created" }));
      useParamsMock.mockReturnValue({});
      useNodeMock.mockReturnValue(null);

      render(
        <GridRuntime>
          <RuntimeProbe />
        </GridRuntime>,
      );

      fireEvent.click(screen.getByLabelText("sidebar-add"));
      fireEvent.click(screen.getByLabelText("entry-create-node"));
      fireEvent.click(screen.getByLabelText("submit-node"));
      expect(await screen.findByRole("alert")).toBeInTheDocument();

      fireEvent.click(screen.getByLabelText("submit-node"));

      await waitFor(() => {
        expect(createNodeMock).toHaveBeenCalledTimes(1);
      });
      expect(createNodeMock).toHaveBeenCalledWith(
        expect.objectContaining({ x: 0, y: 0 }),
        { report: false },
      );
      await waitFor(() => {
        expect(screen.queryByLabelText("submit-node")).not.toBeInTheDocument();
      });
    });
  });

  describe("dialog create placement (P4-5)", () => {
    function trackOccupancy(occ: Set<string>) {
      getGridOccupancyMock.mockImplementation(async () => new Set(occ));
      createNodeMock.mockImplementation(async (v: { x: number; y: number }) => {
        occ.add(`${v.x},${v.y}`);
        return createNode({ id: `n-${v.x}-${v.y}`, x: v.x, y: v.y });
      });
      createBitMock.mockImplementation(async (v: { x: number; y: number }) => {
        occ.add(`${v.x},${v.y}`);
        return { id: `b-${v.x}-${v.y}` };
      });
    }

    afterEach(() => {
      getGridOccupancyMock.mockReset();
      createNodeMock.mockReset();
      createBitMock.mockReset();
    });

    function renderL1Grid() {
      const node = createNode({ id: "l1-grid", title: "Work", level: 0 });
      useParamsMock.mockReturnValue({ nodeId: node.id });
      useNodeMock.mockReturnValue(node);
      render(
        <GridRuntime>
          <RuntimeProbe />
        </GridRuntime>,
      );
    }

    async function createVia(kind: "node" | "bit", times: number) {
      for (let i = 0; i < times; i += 1) {
        fireEvent.click(screen.getByLabelText("sidebar-add"));
        fireEvent.click(screen.getByLabelText(`entry-create-${kind}`));
        fireEvent.click(screen.getByLabelText(`submit-${kind}`));
        const mock = kind === "node" ? createNodeMock : createBitMock;
        await waitFor(() => expect(mock).toHaveBeenCalledTimes(i + 1));
        await waitFor(() =>
          expect(screen.queryByLabelText(`submit-${kind}`)).not.toBeInTheDocument(),
        );
      }
    }

    it("puts Nodes from the left of the left half and Bits from the left of the right half", async () => {
      trackOccupancy(new Set());
      renderL1Grid();

      await createVia("node", 3);
      expect(createNodeMock.mock.calls.map(([v]) => [v.x, v.y])).toEqual([
        [0, 0],
        [1, 0],
        [2, 0],
      ]);

      createBitMock.mockClear();
      await createVia("bit", 3);
      expect(createBitMock.mock.calls.map(([v]) => [v.x, v.y])).toEqual([
        [9, 0],
        [10, 0],
        [11, 0],
      ]);
    });

    it("takes the right half for a Node when the left half is full", async () => {
      const occ = new Set<string>();
      for (let x = 0; x < GRID_COLS / 2; x += 1) {
        for (let y = 0; y < GRID_ROWS; y += 1) occ.add(`${x},${y}`);
      }
      trackOccupancy(occ);
      renderL1Grid();

      await createVia("node", 1);
      expect(createNodeMock).toHaveBeenCalledWith(
        expect.objectContaining({ x: 9, y: 0 }),
        { report: false },
      );
    });

    it("names the current Node and creates nothing when both halves are full", async () => {
      trackOccupancy(fullGrid());
      renderL1Grid();

      fireEvent.click(screen.getByLabelText("sidebar-add"));
      fireEvent.click(screen.getByLabelText("entry-create-node"));
      fireEvent.click(screen.getByLabelText("submit-node"));

      expect(await screen.findByRole("alert")).toHaveTextContent(
        "“Work” has no empty cell. Move or delete an item to make room.",
      );
      expect(createNodeMock).not.toHaveBeenCalled();
      expect(screen.getByLabelText("submit-node")).toBeInTheDocument();
    });
  });

  describe("breadcrumb reveal", () => {
    const phase = () => screen.getByTestId("breadcrumb-reveal").dataset.phase;
    const press = (key = "Escape") =>
      act(() => {
        document.dispatchEvent(new KeyboardEvent("keydown", { key, bubbles: true }));
      });

    function renderNodeGrid() {
      const node = createNode({ id: "parent-node" });
      useParamsMock.mockReturnValue({ nodeId: node.id });
      useNodeMock.mockReturnValue(node);
      return render(
        <GridRuntime>
          <RuntimeProbe />
        </GridRuntime>,
      );
    }

    beforeEach(() => {
      vi.useFakeTimers();
      useEditModeStore.setState({ isEditMode: false });
    });

    afterEach(() => {
      vi.useRealTimers();
      useEditModeStore.setState({ isEditMode: false });
    });

    it("renders the breadcrumb right after Home in the sidebar, shown for the entry", () => {
      renderNodeGrid();

      const home = screen.getByLabelText("sidebar-home");
      expect(home).toHaveAttribute("data-reveal", "true");
      expect(
        home.compareDocumentPosition(screen.getByTestId("breadcrumbs")) &
          Node.DOCUMENT_POSITION_FOLLOWING,
      ).toBeTruthy();
      expect(phase()).toBe("shown");

      act(() => void vi.advanceTimersByTime(3000));
      expect(phase()).toBe("folding");
      act(() => void vi.advanceTimersByTime(350));
      expect(phase()).toBe("hidden");
      expect(screen.getByLabelText("sidebar-home")).toHaveAttribute("data-landing", "true");
    });

    it("reveals on Home hover, hides 1 second after the pointer leaves", () => {
      renderNodeGrid();
      act(() => void vi.advanceTimersByTime(3400));
      expect(phase()).toBe("hidden");

      fireEvent.pointerEnter(screen.getByLabelText("sidebar-home"));
      expect(phase()).toBe("shown");
      fireEvent.pointerLeave(screen.getByLabelText("sidebar-home"));
      act(() => void vi.advanceTimersByTime(1000));
      expect(phase()).toBe("folding");
    });

    it("keeps the toast anchor with the reveal: the row while hidden, below the bar while shown", () => {
      renderNodeGrid();
      expect(useToastAnchorStore.getState().breadcrumbBottom).toBe(62);

      act(() => void vi.advanceTimersByTime(3000));
      // Folding: the stack stays below the bar until it has folded away.
      expect(useToastAnchorStore.getState().breadcrumbBottom).toBe(62);
      act(() => void vi.advanceTimersByTime(400));
      expect(useToastAnchorStore.getState().breadcrumbBottom).toBeNull();

      fireEvent.pointerEnter(screen.getByLabelText("sidebar-home"));
      expect(useToastAnchorStore.getState().breadcrumbBottom).toBe(62);
    });

    it("shows for a whole drag, in place", () => {
      useDndMock.mockReturnValue({
        ...useDndMock(),
        activeItem: null,
      });
      const { rerender } = renderNodeGrid();
      act(() => void vi.advanceTimersByTime(3400));
      expect(phase()).toBe("hidden");

      useDndMock.mockReturnValue({
        ...useDndMock(),
        activeItem: { id: "n1", type: "node", title: "Plans" },
      });
      rerender(
        <GridRuntime>
          <RuntimeProbe />
        </GridRuntime>,
      );
      expect(phase()).toBe("shown");
      expect(screen.getByTestId("breadcrumb-reveal").dataset.instant).toBe("true");
      act(() => void vi.advanceTimersByTime(10000));
      expect(phase()).toBe("shown");
    });

    it("Esc hides the breadcrumb first and exits edit mode on the next press", () => {
      useEditModeStore.setState({ isEditMode: true });
      renderNodeGrid();
      expect(phase()).toBe("shown");

      press();
      expect(useEditModeStore.getState().isEditMode).toBe(true);
      expect(phase()).toBe("folding");

      press();
      expect(useEditModeStore.getState().isEditMode).toBe(false);
    });

    it("Esc on a segment moves focus to Home", () => {
      renderNodeGrid();
      screen.getByLabelText("segment").focus();

      press();

      expect(document.activeElement).toBe(screen.getByLabelText("sidebar-home"));
      expect(phase()).toBe("folding");
    });

    it("Esc leaves the breadcrumb and edit mode alone while a dialog layer is open", () => {
      useEditModeStore.setState({ isEditMode: true });
      renderNodeGrid();
      useQuickCaptureStore.setState({ activeOverlay: "scratch" });

      press();

      expect(phase()).toBe("shown");
      expect(useEditModeStore.getState().isEditMode).toBe(true);
      useQuickCaptureStore.setState({ activeOverlay: null });
    });

    it("Esc leaves the breadcrumb and edit mode alone while the command palette is open", () => {
      useEditModeStore.setState({ isEditMode: true });
      renderNodeGrid();
      useQuickCaptureStore.setState({ activeOverlay: "palette" });

      press();

      expect(phase()).toBe("shown");
      expect(useEditModeStore.getState().isEditMode).toBe(true);
      useQuickCaptureStore.setState({ activeOverlay: null });
    });

    it("Esc leaves the breadcrumb and edit mode alone while an Inbox layer is open, even with focus outside it", () => {
      useEditModeStore.setState({ isEditMode: true });
      renderNodeGrid();
      const layer = renderHook(() => useEscapeLayer(true));
      (document.activeElement as HTMLElement | null)?.blur();

      press();
      expect(phase()).toBe("shown");
      expect(useEditModeStore.getState().isEditMode).toBe(true);

      layer.unmount();
      press();
      expect(phase()).toBe("folding");
    });

    it("Esc leaves everything alone while the deadline picker holds the breadcrumb", () => {
      useEditModeStore.setState({ isEditMode: true });
      renderNodeGrid();
      fireEvent.click(screen.getByLabelText("hold"));

      press();
      expect(phase()).toBe("shown");
      expect(useEditModeStore.getState().isEditMode).toBe(true);

      fireEvent.click(screen.getByLabelText("release"));
      press();
      expect(phase()).toBe("folding");
    });

    it("Esc during a drag changes nothing but the drag", () => {
      useEditModeStore.setState({ isEditMode: true });
      useDndMock.mockReturnValue({
        ...useDndMock(),
        activeItem: { id: "n1", type: "node", title: "Plans" },
      });
      renderNodeGrid();

      press();

      expect(phase()).toBe("shown");
      expect(useEditModeStore.getState().isEditMode).toBe(true);
    });

    it("exits edit mode with Esc on L0, where there is no breadcrumb", () => {
      useEditModeStore.setState({ isEditMode: true });
      useParamsMock.mockReturnValue({});
      useNodeMock.mockReturnValue(null);
      render(
        <GridRuntime>
          <RuntimeProbe />
        </GridRuntime>,
      );

      press();

      expect(useEditModeStore.getState().isEditMode).toBe(false);
    });
  });

  describe("toast anchor", () => {
    it("publishes the bottom of the breadcrumb cluster", () => {
      useParamsMock.mockReturnValue({ nodeId: "parent-node" });
      useNodeMock.mockReturnValue(createNode({ id: "parent-node" }));

      render(
        <GridRuntime>
          <RuntimeProbe />
        </GridRuntime>,
      );

      // The mocked cluster rect is 12 + 50 = 62px from the top.
      expect(useToastAnchorStore.getState().breadcrumbBottom).toBe(62);
    });

    it("returns to the breadcrumb row on unmount", () => {
      useParamsMock.mockReturnValue({ nodeId: "parent-node" });
      useNodeMock.mockReturnValue(createNode({ id: "parent-node" }));

      const { unmount } = render(
        <GridRuntime>
          <RuntimeProbe />
        </GridRuntime>,
      );
      expect(useToastAnchorStore.getState().breadcrumbBottom).toBe(62);

      unmount();

      expect(useToastAnchorStore.getState().breadcrumbBottom).toBeNull();
      expect(useToastAnchorStore.getState().dragActive).toBe(false);
    });

    it("returns to the breadcrumb row when the route becomes the Inbox", () => {
      const parentNode = createNode({ id: "parent-node" });
      const inboxNode = createNode({
        id: "inbox-node",
        title: "Inbox",
        systemRole: "inbox",
        hiddenFromGrid: true,
      });
      useParamsMock.mockReturnValue({ nodeId: parentNode.id });
      useNodeMock.mockReturnValue(parentNode);

      const { rerender } = render(
        <GridRuntime>
          <RuntimeProbe />
        </GridRuntime>,
      );
      expect(useToastAnchorStore.getState().breadcrumbBottom).toBe(62);

      useParamsMock.mockReturnValue({ nodeId: inboxNode.id });
      useNodeMock.mockReturnValue(inboxNode);
      rerender(
        <GridRuntime>
          <RuntimeProbe />
        </GridRuntime>,
      );

      expect(screen.queryByTestId("breadcrumbs")).not.toBeInTheDocument();
      expect(useToastAnchorStore.getState().breadcrumbBottom).toBeNull();
    });

    it("clears the bottom when the Inbox resolves on the same route", () => {
      const callbacks: ResizeObserverCallback[] = [];
      vi.stubGlobal(
        "ResizeObserver",
        class ResizeObserver {
          constructor(private readonly callback: ResizeObserverCallback) {
            callbacks.push(callback);
          }

          disconnect() {}

          observe() {
            this.callback([], this);
          }

          unobserve() {}
        },
      );
      const inboxNode = createNode({
        id: "inbox-node",
        title: "Inbox",
        systemRole: "inbox",
        hiddenFromGrid: true,
      });
      useParamsMock.mockReturnValue({ nodeId: inboxNode.id });
      useNodeMock.mockReturnValue(null);

      const { rerender } = render(
        <GridRuntime>
          <RuntimeProbe />
        </GridRuntime>,
      );
      expect(useToastAnchorStore.getState().breadcrumbBottom).toBe(62);

      useNodeMock.mockReturnValue(inboxNode);
      rerender(
        <GridRuntime>
          <RuntimeProbe />
        </GridRuntime>,
      );
      callbacks.forEach((callback) => callback([], {} as ResizeObserver));

      expect(useToastAnchorStore.getState().breadcrumbBottom).toBeNull();
    });

    it("reports a Node or Bit drag from its start to its end", async () => {
      useParamsMock.mockReturnValue({});
      useNodeMock.mockReturnValue(null);
      const handleDragStart = vi.fn();
      const handleDragEnd = vi.fn().mockResolvedValue(null);
      useDndMock.mockReturnValue({ ...useDndMock(), handleDragStart, handleDragEnd });
      const startEvent = { active: { id: "draggable-bit-1" } };

      render(
        <GridRuntime>
          <RuntimeProbe />
        </GridRuntime>,
      );
      expect(useToastAnchorStore.getState().dragActive).toBe(false);

      act(() => dndContextProps.current?.onDragStart?.(startEvent));
      expect(handleDragStart).toHaveBeenCalledWith(startEvent);
      expect(useToastAnchorStore.getState().dragActive).toBe(true);

      await act(async () => {
        await dndContextProps.current?.onDragEnd?.({ active: { id: "draggable-bit-1" } });
      });
      expect(handleDragEnd).toHaveBeenCalledTimes(1);
      expect(useToastAnchorStore.getState().dragActive).toBe(false);
    });

    it("clears the toast drag flag and the useDnd drag state when a drag is cancelled", () => {
      useParamsMock.mockReturnValue({});
      useNodeMock.mockReturnValue(null);
      const handleDragCancel = vi.fn();
      useDndMock.mockReturnValue({
        ...useDndMock(),
        handleDragCancel,
        activeItem: { id: "bit-1", type: "bit", title: "Ship launch" },
      });

      render(
        <GridRuntime>
          <RuntimeProbe />
        </GridRuntime>,
      );

      act(() => dndContextProps.current?.onDragStart?.({ active: { id: "draggable-bit-1" } }));
      expect(useToastAnchorStore.getState().dragActive).toBe(true);

      act(() => dndContextProps.current?.onDragCancel?.({ active: { id: "draggable-bit-1" } }));
      expect(useToastAnchorStore.getState().dragActive).toBe(false);
      expect(handleDragCancel).toHaveBeenCalledOnce();
    });

    it("sets the tab title: app name on L0, the Node's name, Inbox and Archive", () => {
      const cases: Array<[Record<string, unknown>, string | null, string]> = [
        [{}, null, "Grid"],
        [{ nodeId: "n1" }, createNode({ id: "n1", title: "Plans" }) as never, "Plans – Grid"],
        [{ nodeId: "i1" }, createNode({ id: "i1", title: "Inbox", systemRole: "inbox" }) as never, "Inbox – Grid"],
        [{ nodeId: "a1" }, createNode({ id: "a1", title: "x", systemRole: "archive_view" }) as never, "Archive – Grid"],
      ];
      for (const [params, node, title] of cases) {
        useParamsMock.mockReturnValue(params);
        useNodeMock.mockReturnValue(node);
        const { unmount } = render(
          <GridRuntime>
            <RuntimeProbe />
          </GridRuntime>,
        );
        expect(document.title).toBe(title);
        unmount();
      }
    });

    it("does not use the previous Node's name while the routed Node has not arrived", () => {
      useParamsMock.mockReturnValue({ nodeId: "n2" });
      useNodeMock.mockReturnValue(createNode({ id: "n1", title: "Plans" }));
      render(
        <GridRuntime>
          <RuntimeProbe />
        </GridRuntime>,
      );
      expect(document.title).toBe("Grid");
    });

    it("measures the breadcrumb when it appears after a stale Inbox node on client navigation", () => {
      const inboxNode = createNode({
        id: "inbox-node",
        title: "Inbox",
        systemRole: "inbox",
        hiddenFromGrid: true,
      });
      const parentNode = createNode({ id: "parent-node" });
      useParamsMock.mockReturnValue({ nodeId: inboxNode.id });
      useNodeMock.mockReturnValue(inboxNode);

      const { rerender } = render(
        <GridRuntime>
          <RuntimeProbe />
        </GridRuntime>,
      );
      expect(useToastAnchorStore.getState().breadcrumbBottom).toBeNull();

      // The route changes while the hook still holds the Inbox: that value is not the routed Node
      // (pending), so the Inbox no longer hides the breadcrumb of the Grid being opened.
      useParamsMock.mockReturnValue({ nodeId: parentNode.id });
      rerender(
        <GridRuntime>
          <RuntimeProbe />
        </GridRuntime>,
      );
      expect(screen.getByTestId("breadcrumbs")).toBeInTheDocument();

      useNodeMock.mockReturnValue(parentNode);
      rerender(
        <GridRuntime>
          <RuntimeProbe />
        </GridRuntime>,
      );

      expect(screen.getByTestId("breadcrumbs")).toBeInTheDocument();
      expect(useToastAnchorStore.getState().breadcrumbBottom).toBe(62);
    });
  });

  describe("unavailable Grid (Task 252)", () => {
    const missing = { status: "missing", node: null } as const;
    const renderRuntime = () =>
      render(
        <GridRuntime>
          <RuntimeProbe />
        </GridRuntime>,
      );
    const screenId = "grid-unavailable";

    it("shows the screen in place of the Grid for a missing Node: no breadcrumb, the app name as tab title, no page children", () => {
      useParamsMock.mockReturnValue({ nodeId: "gone" });
      useNodeMock.mockReturnValue(null);
      useRoutedNodeMock.mockReturnValue(missing);

      renderRuntime();

      expect(screen.getByTestId(screenId)).toBeInTheDocument();
      expect(screen.getByRole("heading", { level: 1, name: "Couldn't open this Grid." })).toBeInTheDocument();
      expect(screen.queryByTestId("breadcrumbs")).not.toBeInTheDocument();
      expect(screen.queryByLabelText("add-at-cell")).not.toBeInTheDocument();
      expect(document.title).toBe("Grid");
    });

    it.each([
      ["in Trash", { deletedAt: 5 }],
      ["archived", { archivedAt: 5 }],
    ])("shows the screen for a Node %s", (_name, patch) => {
      const node = createNode({ id: "n1", level: 0, ...patch });
      useParamsMock.mockReturnValue({ nodeId: "n1" });
      useNodeMock.mockReturnValue(node);

      renderRuntime();

      expect(screen.getByTestId(screenId)).toBeInTheDocument();
      expect(screen.queryByTestId("breadcrumbs")).not.toBeInTheDocument();
    });

    it("does not show the screen for a Node hidden from Home, or for the Inbox and Archive", () => {
      for (const node of [
        createNode({ id: "h1", hiddenFromGrid: true }),
        createNode({ id: "h2", systemRole: "inbox", hiddenFromGrid: true }),
        createNode({ id: "h3", systemRole: "archive_view", hiddenFromGrid: true }),
      ]) {
        useParamsMock.mockReturnValue({ nodeId: node.id });
        useNodeMock.mockReturnValue(node);
        const { unmount } = renderRuntime();
        expect(screen.queryByTestId(screenId)).not.toBeInTheDocument();
        unmount();
      }
    });

    it("never shows the screen before the read, nor for a stale Node of the previous id (no flash)", () => {
      const shown: boolean[] = [];
      const first = createNode({ id: "a", level: 0 });
      useParamsMock.mockReturnValue({ nodeId: "a" });
      useNodeMock.mockReturnValue(first);
      const { rerender } = renderRuntime();
      shown.push(screen.queryByTestId(screenId) !== null);

      // client navigation: the route is "b", the hook still returns Node "a"
      useParamsMock.mockReturnValue({ nodeId: "b" });
      useNodeMock.mockReturnValue(first);
      rerender(
        <GridRuntime>
          <RuntimeProbe />
        </GridRuntime>,
      );
      shown.push(screen.queryByTestId(screenId) !== null);
      expect(screen.getByLabelText("add-at-cell")).toBeInTheDocument();

      useNodeMock.mockReturnValue(createNode({ id: "b", level: 0 }));
      rerender(
        <GridRuntime>
          <RuntimeProbe />
        </GridRuntime>,
      );
      shown.push(screen.queryByTestId(screenId) !== null);
      expect(shown).toEqual([false, false, false]);
    });

    it("does not judge at L0, where there is no routed id", () => {
      useParamsMock.mockReturnValue({});
      useNodeMock.mockReturnValue(null);
      useRoutedNodeMock.mockReturnValue(missing);

      renderRuntime();

      expect(screen.queryByTestId(screenId)).not.toBeInTheDocument();
      expect(screen.getByLabelText("add-at-cell")).toBeInTheDocument();
    });

    it("returns to the Grid when the Node is restored", () => {
      useParamsMock.mockReturnValue({ nodeId: "n1" });
      useNodeMock.mockReturnValue(createNode({ id: "n1", deletedAt: 5 }));
      const { rerender } = renderRuntime();
      expect(screen.getByTestId(screenId)).toBeInTheDocument();

      useNodeMock.mockReturnValue(createNode({ id: "n1", deletedAt: null }));
      rerender(
        <GridRuntime>
          <RuntimeProbe />
        </GridRuntime>,
      );
      expect(screen.queryByTestId(screenId)).not.toBeInTheDocument();
      expect(screen.getByLabelText("add-at-cell")).toBeInTheDocument();
    });

    it("disables the sidebar + with its reason only while the screen shows", () => {
      useParamsMock.mockReturnValue({ nodeId: "n1" });
      useNodeMock.mockReturnValue(createNode({ id: "n1", deletedAt: 5 }));
      const { rerender } = renderRuntime();
      const add = screen.getByLabelText("sidebar-add");
      expect(add).toBeDisabled();
      expect(add).toHaveAttribute("title", "Adding restricted on this page");

      useNodeMock.mockReturnValue(createNode({ id: "n1" }));
      rerender(
        <GridRuntime>
          <RuntimeProbe />
        </GridRuntime>,
      );
      expect(screen.getByLabelText("sidebar-add")).toBeEnabled();
    });

    describe("surfaces closed when the screen appears", () => {
      const valid = createNode({ id: "n1", level: 0 });
      const trashed = createNode({ id: "n1", level: 0, deletedAt: 5 });
      const flip = (rerender: (ui: React.ReactElement) => void) => {
        useNodeMock.mockReturnValue(trashed);
        rerender(
          <GridRuntime>
            <RuntimeProbe />
          </GridRuntime>,
        );
      };
      beforeEach(() => {
        useParamsMock.mockReturnValue({ nodeId: "n1" });
        useNodeMock.mockReturnValue(valid);
      });

      it("leaves no menu of a card open, and the screen takes the focus", async () => {
        const Page = ({ children }: { children?: React.ReactNode }) => <GridRuntime>{children}</GridRuntime>;
        const page = (
          <ItemMenu menu={{ node: createNode({ id: "child", title: "Child" }), onEdit: vi.fn() }} onOpen={vi.fn()}>
            {() => <button type="button">Child</button>}
          </ItemMenu>
        );
        const { rerender } = render(<Page>{page}</Page>);
        fireEvent.contextMenu(screen.getByRole("button", { name: "Child" }));
        expect(screen.getByRole("menu")).toBeInTheDocument();

        useNodeMock.mockReturnValue(trashed);
        rerender(<Page>{page}</Page>);
        expect(screen.queryByRole("menu")).not.toBeInTheDocument();
        await waitFor(() => expect(screen.getByRole("button", { name: "Go to Home" })).toHaveFocus());
      });

      it("closes the + entry surface but not the Scratch capture modal", () => {
        const { rerender } = renderRuntime();
        fireEvent.click(screen.getByLabelText("sidebar-add"));
        expect(screen.getByTestId("entry-surface")).toBeInTheDocument();
        flip(rerender);
        expect(screen.queryByTestId("entry-surface")).not.toBeInTheDocument();
        expect(useQuickCaptureStore.getState().activeOverlay).toBeNull();

        useNodeMock.mockReturnValue(valid);
        rerender(
          <GridRuntime>
            <RuntimeProbe />
          </GridRuntime>,
        );
        act(() => useQuickCaptureStore.getState().setActiveOverlay("scratch"));
        flip(rerender);
        expect(useQuickCaptureStore.getState().activeOverlay).toBe("scratch");
      });

      it("closes the cell-opened chooser, and a create dialog opened from it", () => {
        const { rerender } = renderRuntime();
        fireEvent.click(screen.getByLabelText("add-at-cell"));
        expect(screen.getByTestId("create-item-chooser")).toBeInTheDocument();
        flip(rerender);
        expect(screen.queryByTestId("create-item-chooser")).not.toBeInTheDocument();

        useNodeMock.mockReturnValue(valid);
        rerender(
          <GridRuntime>
            <RuntimeProbe />
          </GridRuntime>,
        );
        fireEvent.click(screen.getByLabelText("add-at-cell"));
        fireEvent.click(screen.getByLabelText("choose-node"));
        expect(screen.getByLabelText("submit-node")).toBeInTheDocument();
        flip(rerender);
        expect(screen.queryByLabelText("submit-node")).not.toBeInTheDocument();
      });

      it("does not bring a closed surface back when the Node is restored", () => {
        const { rerender } = renderRuntime();
        fireEvent.click(screen.getByLabelText("add-at-cell"));
        flip(rerender);
        useNodeMock.mockReturnValue(valid);
        rerender(
          <GridRuntime>
            <RuntimeProbe />
          </GridRuntime>,
        );
        expect(screen.queryByTestId("create-item-chooser")).not.toBeInTheDocument();
      });

      it("closes both move confirmations through their cancel handlers so the drag rolls back", () => {
        const cancelNode = vi.fn();
        const cancelAncestor = vi.fn();
        useDndMock.mockReturnValue({
          sensors: [],
          activeItem: null,
          handleDragStart: vi.fn(),
          handleDragEnd: vi.fn(),
          handleDragOver: vi.fn(),
          handleNodeMoveConfirm: vi.fn(),
          handleNodeMoveCancel: cancelNode,
          handleAncestorMoveConfirm: vi.fn(),
          handleAncestorMoveCancel: cancelAncestor,
          pendingNodeMove: { itemTitle: "A", targetNodeTitle: "B" },
          pendingAncestorMove: { itemTitle: "C", targetNodeTitle: "D" },
        });
        const { rerender } = renderRuntime();
        expect(cancelNode).not.toHaveBeenCalled();
        flip(rerender);
        expect(cancelNode).toHaveBeenCalled();
        expect(cancelAncestor).toHaveBeenCalled();
      });
    });

    describe("focus on Go to Home", () => {
      beforeEach(() => {
        useParamsMock.mockReturnValue({ nodeId: "n1" });
        useNodeMock.mockReturnValue(createNode({ id: "n1", deletedAt: 5 }));
      });

      it("moves to Go to Home when no layer is open", () => {
        renderRuntime();
        expect(screen.getByRole("button", { name: "Go to Home" })).toHaveFocus();
      });

      it("leaves an open Scratch capture modal its focus, and takes it when that layer closes", () => {
        useQuickCaptureStore.setState({ activeOverlay: "scratch" });
        renderRuntime();
        const button = screen.getByRole("button", { name: "Go to Home" });
        expect(button).not.toHaveFocus();
        act(() => useQuickCaptureStore.getState().closeAll());
        expect(button).toHaveFocus();
      });

      it("waits while ?bit= is in the URL and moves when it leaves", () => {
        const url = new URL(window.location.href);
        url.search = "?bit=b1";
        window.history.replaceState(null, "", url);
        searchParamsMock.current = new URLSearchParams("bit=b1");
        const { rerender } = renderRuntime();
        const button = screen.getByRole("button", { name: "Go to Home" });
        expect(button).not.toHaveFocus();
        window.history.replaceState(null, "", window.location.pathname);
        searchParamsMock.current = new URLSearchParams();
        rerender(
          <GridRuntime>
            <RuntimeProbe />
          </GridRuntime>,
        );
        expect(button).toHaveFocus();
      });
    });
  });

  // The Create Bit dialog needs a chosen parent and the calendar data hook; the Create Node dialog
  // opens from the same runtime path, so the host check uses it.
  it("Create Node title (real dialog): Enter during IME composition does nothing; the Enter after composition acts once", async () => {
    realCreateNodeDialog.on = true;
    try {
      useParamsMock.mockReturnValue({});
      useNodeMock.mockReturnValue(null);
      getGridOccupancyMock.mockResolvedValue(new Set(["0,0"]));
      createNodeMock.mockResolvedValue(createNode({ id: "created-root" }));
      render(
        <GridRuntime>
          <RuntimeProbe />
        </GridRuntime>,
      );
      fireEvent.click(screen.getByLabelText("sidebar-add"));
      fireEvent.click(screen.getByLabelText("entry-create-node"));
      const field = await screen.findByLabelText("Title");
      fireEvent.change(field, { target: { value: "Composed node" } });

      for (const kind of ENTER_SEQUENCE) {
        await act(async () => {
          pressEnter(field, kind);
          for (let i = 0; i < 10; i++) await Promise.resolve();
        });
        expect(createNodeMock).toHaveBeenCalledTimes(kind === "plain" ? 1 : 0);
      }
      expect(createNodeMock).toHaveBeenCalledWith(
        expect.objectContaining({ title: "Composed node", parentId: null, level: 0 }),
        { report: false },
      );
    } finally {
      realCreateNodeDialog.on = false;
    }
  });
});
