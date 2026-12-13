"use client";

import { DndContext } from "@dnd-kit/core";
import { useParams, useSearchParams } from "next/navigation";
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { CreateBitDialog } from "@/components/grid/create-bit-dialog";
import { CreateItemChooser } from "@/components/grid/create-item-chooser";
import { CreateNodeDialog } from "@/components/grid/create-node-dialog";
import {
  DeleteConfirmDialog,
  type PendingDelete,
} from "@/components/grid/delete-confirm-dialog";
import { EditModeOverlay } from "@/components/grid/edit-mode-overlay";
import { Breadcrumbs } from "@/components/layout/breadcrumbs";
import { GridUnavailable } from "@/components/layout/grid-unavailable";
import { Sidebar } from "@/components/layout/sidebar";
import { EntrySurface } from "@/components/quick-capture/entry-surface";
import { ArchiveView } from "@/components/archive/archive-view";
import { TriageWorkspace } from "@/components/triage/triage-workspace";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { useBreadcrumbReveal, useEscapeOrder } from "@/hooks/use-breadcrumb-reveal";
import { useDnd } from "@/hooks/use-dnd";
import { useDocumentTitle } from "@/hooks/use-document-title";
import { useGridActions } from "@/hooks/use-grid-actions";
import { isNodeAvailable, useRoutedNode } from "@/hooks/use-node";
import {
  CREATE_DIALOG_DEADLINE_EXCEEDS_PARENT,
  createDialogNoEmptyCell,
  GRID_UNAVAILABLE,
} from "@/lib/copy/feedback";
import { gridCollisionDetection } from "@/lib/grid-dnd";
import { cn } from "@/lib/utils";
import { hexToHsl } from "@/lib/utils/color";
import { findNearestEmptyCell } from "@/lib/utils/bfs";
import { findCreateCell } from "@/lib/utils/create-placement";
import { createTargetFor } from "@/lib/utils/create-target";
import { isDeadlineAfter } from "@/lib/utils/deadline";
import { classifyCreateRefusal } from "@/lib/feedback/create-refusal";
import { dropReportedFailure } from "@/lib/db/write-failure";
import { useEditModeStore } from "@/stores/edit-mode-store";
import { useSearchStore } from "@/stores/search-store";
import { useQuickCaptureStore } from "@/stores/quick-capture-store";
import { useToastAnchorStore } from "@/stores/toast-anchor-store";
import type { Node } from "@/types";
import { AddFlowProvider } from "./add-flow-context";

type PlacementContext =
  | { mode: "auto" }
  | { mode: "cell"; x: number; y: number };
type OpenDialogType = "node" | "bit" | null;
// The create-dialog target for a Node created at L0 (SPEC §Feedback copy).
const HOME_TARGET = "Home";
type DeleteRequest = NonNullable<PendingDelete>;

// A layer above the breadcrumb in the Escape order (SPEC §Breadcrumb reveal and Home
// button): the dialog layer (a dialog, the Bit popup, the palette, the Search overlay, the
// `+` entry surface, the Scratch modal) or an open menu. Radix layers are in the DOM
// while open; the others are read from their stores and the URL.
function isDialogLayerOpen(): boolean {
  if (useQuickCaptureStore.getState().activeOverlay !== null) return true;
  if (useSearchStore.getState().isOpen) return true;
  if (new URLSearchParams(window.location.search).has("bit")) return true;
  return (
    document.querySelector(
      '[role="dialog"]:not([data-state="closed"]), [role="alertdialog"]:not([data-state="closed"]), [role="menu"]:not([data-state="closed"])',
    ) !== null
  );
}

type DeleteFlowContextValue = {
  requestDelete: (item: DeleteRequest) => void;
};

const DeleteFlowContext = createContext<DeleteFlowContextValue | null>(null);

export function useDeleteFlow(): DeleteFlowContextValue {
  const context = useContext(DeleteFlowContext);

  if (!context) {
    throw new Error("useDeleteFlow must be used within GridRuntime");
  }

  return context;
}

export function GridRouteBody({
  children,
  node,
  unavailable = false,
  isLayerOpen,
  recheckKey,
}: {
  children: React.ReactNode;
  node: Node | null | undefined;
  /** The routed Node is missing, in Trash or archived: the screen takes the Grid's place. */
  unavailable?: boolean;
  isLayerOpen?: () => boolean;
  recheckKey?: unknown;
}) {
  if (unavailable) {
    return <GridUnavailable isLayerOpen={isLayerOpen ?? isDialogLayerOpen} recheckKey={recheckKey} />;
  }
  if (node?.systemRole === "archive_view") {
    return <ArchiveView node={node} />;
  }
  if (node?.systemRole === "inbox") {
    return <TriageWorkspace node={node} />;
  }
  return children;
}

export function GridRuntime({ children }: { children: React.ReactNode }) {
  const params = useParams<{ nodeId?: string | string[] }>();
  const nodeId = typeof params.nodeId === "string" ? params.nodeId : null;
  // The one owner of the routed read (ST15): the value belongs to the routed id, or it is null
  // before the read and when the Node is missing. The availability is judged here, once, so the
  // screen, the breadcrumb and the sidebar `+` never disagree for a frame.
  const routed = useRoutedNode(nodeId ?? "");
  const node = routed.node;
  // L0 has no routed id: `""` reads as missing there and is never judged.
  const unavailable =
    nodeId !== null &&
    (routed.status === "missing" || (routed.status === "found" && !isNodeAvailable(routed.node)));
  const isInboxRoute = node?.systemRole === "inbox";
  const isArchiveRoute = node?.systemRole === "archive_view";
  // Only a Node's Grid has a breadcrumb: L0, the Inbox, the Archive and the unavailable screen
  // have none.
  const showsBreadcrumb = nodeId !== null && !isInboxRoute && !isArchiveRoute && !unavailable;
  useDocumentTitle(
    nodeId === null || unavailable
      ? null
      : node?.systemRole === "inbox"
        ? "Inbox"
        : node?.systemRole === "archive_view"
          ? "Archive"
          : (node?.title ?? null),
  );
  const displayLevel = nodeId === null ? 0 : (node?.level ?? 0) + 1;
  const isLeafLevel = displayLevel >= 3;
  // Where a dialog create goes (SPEC Quick Capture, Outside a Grid; R23): the Inbox and Archive
  // pages are outside a Grid like L0, so a Node goes to Home and a Bit needs a chosen parent; a
  // system Node is never a dialog parent. `null` until the routed Node is read.
  const createTarget = createTargetFor(nodeId, routed);
  const {
    activeItem,
    handleDragCancel,
    handleDragEnd,
    handleDragOver,
    handleDragStart,
    handleNodeMoveCancel,
    handleNodeMoveConfirm,
    handleAncestorMoveConfirm,
    handleAncestorMoveCancel,
    pendingNodeMove,
    pendingAncestorMove,
    sensors,
  } = useDnd();
  const {
    createBit,
    createNode,
    getGridOccupancy,
    softDeleteBit,
    softDeleteNode,
  } = useGridActions();
  const [placementContext, setPlacementContext] = useState<PlacementContext>({
    mode: "auto",
  });
  const [openDialogType, setOpenDialogType] = useState<OpenDialogType>(null);
  const [chooserOpen, setChooserOpen] = useState(false);
  const [pendingDelete, setPendingDelete] = useState<PendingDelete>(null);
  const [error, setError] = useState<string | undefined>(undefined);
  const [breadcrumbHeld, setBreadcrumbHeld] = useState(false);
  const clusterRef = useRef<HTMLDivElement>(null);
  const activeOverlay = useQuickCaptureStore((state) => state.activeOverlay);
  const setActiveOverlay = useQuickCaptureStore((state) => state.setActiveOverlay);
  const closeAll = useQuickCaptureStore((state) => state.closeAll);
  const setToastBreadcrumbBottom = useToastAnchorStore(
    (state) => state.setBreadcrumbBottom,
  );
  const setToastDragActive = useToastAnchorStore((state) => state.setDragActive);
  const resetToastAnchor = useToastAnchorStore((state) => state.reset);

  const searchParams = useSearchParams();
  const searchOpen = useSearchStore((state) => state.isOpen);
  // Everything `isDialogLayerOpen` reads that is not in the DOM: the unavailable screen asks its
  // focus rule again when one of them changes.
  const layerKey = `${activeOverlay ?? ""}|${searchOpen}|${searchParams.has("bit")}`;

  const isEditMode = useEditModeStore((state) => state.isEditMode);
  const disableEditMode = useEditModeStore((state) => state.disable);
  const reveal = useBreadcrumbReveal({
    enabled: showsBreadcrumb,
    nodeId,
    dragging: activeItem !== null,
  });
  const { dismiss: dismissBreadcrumb, setHeld } = reveal;
  const handleHeldChange = useCallback(
    (held: boolean) => {
      setBreadcrumbHeld(held);
      setHeld(held);
    },
    [setHeld],
  );

  useEscapeOrder({
    dragging: activeItem !== null,
    isLayerOpen: isDialogLayerOpen,
    held: breadcrumbHeld,
    breadcrumbShown: reveal.phase === "shown",
    editMode: isEditMode,
    hideBreadcrumb: dismissBreadcrumb,
    exitEditMode: disableEditMode,
    focusHome: () => {
      const focused = document.activeElement;
      if (focused && clusterRef.current?.contains(focused)) {
        document.querySelector<HTMLElement>('[data-app-role="home-button"]')?.focus();
      }
    },
  });

  // Leaving the Grid layout (Trash, Calendar) must not keep a Grid page's offset.
  useEffect(() => resetToastAnchor, [resetToastAnchor]);

  // The toast stack sits below the breadcrumb only while it is shown; hidden, it
  // sits at the breadcrumb row.
  useEffect(() => {
    const cluster = clusterRef.current;

    // The stack stays below the bar until it has folded away.
    if (!cluster || reveal.phase === "hidden") {
      setToastBreadcrumbBottom(null);
      return;
    }

    const clusterElement = cluster;

    function updateAnchor() {
      const rect = clusterElement.getBoundingClientRect();
      setToastBreadcrumbBottom(
        clusterElement.isConnected && rect.height > 0 ? rect.bottom : null,
      );
    }

    const ro = new ResizeObserver(updateAnchor);
    ro.observe(clusterElement);
    updateAnchor();

    return () => {
      ro.disconnect();
      setToastBreadcrumbBottom(null);
    };
  }, [reveal.phase, setToastBreadcrumbBottom, nodeId, showsBreadcrumb]);

  // When the screen appears, every create and confirm surface this component hosts closes: no
  // write starts from it (ST16, ST30, ST38). Not `closeAll`, which would also close the Scratch
  // capture modal; that one writes to the Inbox and stays. Move confirmations close through their
  // cancel handlers so the drag state rolls back.
  useEffect(() => {
    if (!unavailable) return;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- closes every create and confirm surface when the unavailable screen appears (ST16, ST30, ST38); newly reported by eslint-plugin-react-hooks 7.1 (Next.js 16.5 upgrade); behaviour unchanged
    setChooserOpen(false);
    setOpenDialogType(null);
    setPendingDelete(null);
    setError(undefined);
    if (useQuickCaptureStore.getState().activeOverlay === "entry") {
      useQuickCaptureStore.getState().setActiveOverlay(null);
    }
    if (pendingNodeMove !== null) handleNodeMoveCancel();
    if (pendingAncestorMove !== null) handleAncestorMoveCancel();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [unavailable]);

  function openAdd(context: PlacementContext) {
    setPlacementContext(context);
    setError(undefined);

    if (isLeafLevel) {
      setOpenDialogType("bit");
      return;
    }

    if (nodeId === null) {
      setOpenDialogType("node");
      return;
    }

    setChooserOpen(true);
  }

  function handleDialogOpenChange(open: boolean, type: OpenDialogType) {
    if (!open) {
      setError(undefined);
      if (openDialogType === type) {
        setOpenDialogType(null);
      }
    }
  }

  async function handleNodeSubmit({
    title,
    icon,
    colorHex,
    deadline,
    deadlineAllDay,
  }: {
    title: string;
    icon: string;
    colorHex: string;
    deadline: number | null;
    deadlineAllDay: boolean;
  }) {
    if (createTarget === null) {
      setError("Unable to find parent node.");
      return;
    }

    const { parentId, parentNode, level } = createTarget;
    // The Node whose Grid receives the new Node: the current Node, or Home.
    const targetTitle = parentNode?.title ?? HOME_TARGET;
    setError(undefined);

    try {
      if (
        deadline !== null &&
        parentNode !== null &&
        parentNode.deadline !== null &&
        isDeadlineAfter(deadline, deadlineAllDay, parentNode.deadline, parentNode.deadlineAllDay)
      ) {
        setError(CREATE_DIALOG_DEADLINE_EXCEEDS_PARENT.node);
        return;
      }

      const occupied = await getGridOccupancy(parentId);
      // Auto placement starts in the kind's half (SPEC Quick Capture Create, Placement);
      // an edit-mode empty-cell create keeps its cell.
      const cell =
        placementContext.mode === "auto"
          ? findCreateCell(occupied, "node")
          : findNearestEmptyCell(occupied, placementContext.x, placementContext.y);

      if (cell === null) {
        setError(createDialogNoEmptyCell(targetTitle));
        return;
      }

      await createNode({
        title: title.trim(),
        color: hexToHsl(colorHex),
        icon,
        deadline,
        deadlineAllDay,
        parentId,
        level,
        x: cell.x,
        y: cell.y,
      }, { report: false });
      setOpenDialogType(null);
    } catch (submissionError) {
      const refusal = classifyCreateRefusal(submissionError, {
        title: title.trim(),
        target: targetTitle,
        kind: "node",
      });
      if (refusal.outcome === "kept") {
        setOpenDialogType(null);
      } else if (refusal.outcome === "line") {
        setError(refusal.text);
      } else if (refusal.outcome === "stay") {
        // Offline: the toast was shown; the dialog keeps its input.
      } else {
        setError(
          submissionError instanceof Error
            ? submissionError.message
            : "Unable to create node.",
        );
      }
    }
  }

  async function handleBitSubmit({
    title,
    icon,
    deadline,
    deadlineAllDay,
    priority,
    description,
    parentId: dialogParentId,
    parentTitle: dialogParentTitle,
  }: {
    title: string;
    icon: string;
    deadline: number | null;
    deadlineAllDay: boolean;
    priority: "high" | "mid" | "low" | null;
    description: string;
    parentId?: string | null;
    parentTitle?: string | null;
  }) {
    if (createTarget === null) {
      setError("Unable to find parent node.");
      return;
    }

    // Outside a Grid only the parent chosen in the dialog (which offers only live ordinary
    // Nodes); inside one, the current Node.
    const effectiveParentId = createTarget.requireParent
      ? (dialogParentId ?? null)
      : createTarget.parentId;
    // The Node whose Grid receives the Bit: the current Node, or the chosen parent.
    const targetTitle = createTarget.requireParent
      ? (dialogParentTitle ?? null)
      : (createTarget.parentNode?.title ?? null);

    if (!effectiveParentId) {
      setError("A parent node is required to create a bit.");
      return;
    }

    setError(undefined);

    try {
      const occupied = await getGridOccupancy(effectiveParentId);
      // Auto placement starts in the kind's half (SPEC Quick Capture Create, Placement);
      // an edit-mode empty-cell create keeps its cell.
      const cell =
        placementContext.mode === "auto"
          ? findCreateCell(occupied, "bit")
          : findNearestEmptyCell(occupied, placementContext.x, placementContext.y);

      if (cell === null) {
        setError(
          targetTitle === null
            ? "Unable to find parent node."
            : createDialogNoEmptyCell(targetTitle),
        );
        return;
      }

      await createBit({
        title: title.trim(),
        description,
        icon,
        deadline,
        deadlineAllDay,
        priority,
        parentId: effectiveParentId,
        x: cell.x,
        y: cell.y,
      }, { report: false });
      setOpenDialogType(null);
    } catch (submissionError) {
      const refusal = classifyCreateRefusal(submissionError, {
        title: title.trim(),
        target: targetTitle,
        kind: "bit",
      });
      if (refusal.outcome === "kept") {
        setOpenDialogType(null);
      } else if (refusal.outcome === "line") {
        setError(refusal.text);
      } else if (refusal.outcome === "stay") {
        // Offline: the toast was shown; the dialog keeps its input.
      } else {
        setError(
          submissionError instanceof Error
            ? submissionError.message
            : "Unable to create bit.",
        );
      }
    }
  }

  async function handleDeleteConfirm() {
    if (!pendingDelete) {
      return;
    }

    if (pendingDelete.type === "node") {
      await softDeleteNode(pendingDelete.id).catch(dropReportedFailure);
    } else {
      await softDeleteBit(pendingDelete.id).catch(dropReportedFailure);
    }

    setPendingDelete(null);
  }

  const deleteFlowValue = useMemo<DeleteFlowContextValue>(
    () => ({
      requestDelete: (item) => setPendingDelete(item),
    }),
    [],
  );

  return (
    <DeleteFlowContext.Provider value={deleteFlowValue}>
      <DndContext
        collisionDetection={gridCollisionDetection}
        // The toast stack turns translucent and lets the pointer through while a
        // Node or Bit is dragged, so the cells under it stay droppable (F12). It
        // follows the drag events; a cancelled drag clears both it and `activeItem`.
        onDragCancel={() => {
          setToastDragActive(false);
          handleDragCancel();
        }}
        onDragEnd={async (event) => {
          setToastDragActive(false);
          const deleteRequest = await handleDragEnd(event);
          if (deleteRequest) {
            setPendingDelete(deleteRequest);
          }
        }}
        onDragOver={handleDragOver}
        onDragStart={(event) => {
          setToastDragActive(true);
          handleDragStart(event);
        }}
        sensors={sensors}
        autoScroll={false}
      >
        <div className="flex h-screen overflow-hidden bg-background">
          <Sidebar
            onAddClick={() =>
              setActiveOverlay(activeOverlay === "entry" ? null : "entry")
            }
            isAddActive={activeOverlay === "entry"}
            dragActiveItem={activeItem}
            addDisabledReason={unavailable ? GRID_UNAVAILABLE.addRestricted : undefined}
            homeLanding={reveal.landing}
            homeRevealHandlers={showsBreadcrumb ? reveal.homeHandlers : undefined}
            breadcrumbSlot={
              showsBreadcrumb && nodeId !== null ? (
                <Breadcrumbs
                  ref={clusterRef}
                  dragActiveItem={activeItem}
                  handlers={reveal.barHandlers}
                  instant={reveal.instant}
                  nodeId={nodeId}
                  onHeldChange={handleHeldChange}
                  phase={reveal.phase}
                />
              ) : undefined
            }
          />
          <EntrySurface
            open={activeOverlay === "entry" && !unavailable}
            canCreateNode={!isLeafLevel}
            onClose={closeAll}
            onScratch={() => setActiveOverlay("scratch")}
            onCreateNode={() => {
              closeAll();
              setError(undefined);
              setPlacementContext({ mode: "auto" });
              setOpenDialogType("node");
            }}
            onCreateBit={() => {
              closeAll();
              setError(undefined);
              setPlacementContext({ mode: "auto" });
              setOpenDialogType("bit");
            }}
          />
          <main
            className="relative ml-12 flex-1 overflow-hidden"
            data-level={displayLevel}
            data-testid="display-level"
          >
            <AddFlowProvider
              openAddAtCell={(x, y) => openAdd({ mode: "cell", x, y })}
            >
              <div
                className={cn(
                  "h-full overflow-x-hidden",
                  activeItem ? "overflow-hidden" : "overflow-y-auto",
                )}
                data-dragging={activeItem ? "true" : undefined}
              >
                <GridRouteBody
                  node={node}
                  unavailable={unavailable}
                  isLayerOpen={isDialogLayerOpen}
                  recheckKey={layerKey}
                >
                  {children}
                </GridRouteBody>
              </div>
            </AddFlowProvider>
            <EditModeOverlay />
            <CreateItemChooser
              onChooseBit={() => setOpenDialogType("bit")}
              onChooseNode={() => setOpenDialogType("node")}
              onOpenChange={(open) => {
                if (!open) {
                  setError(undefined);
                }

                setChooserOpen(open);
              }}
              open={chooserOpen && !unavailable}
            />
            <CreateNodeDialog
              error={openDialogType === "node" ? error : undefined}
              level={createTarget?.level ?? displayLevel}
              onOpenChange={(open) => handleDialogOpenChange(open, "node")}
              onSubmit={handleNodeSubmit}
              open={openDialogType === "node" && !unavailable}
            />
            <CreateBitDialog
              error={openDialogType === "bit" ? error : undefined}
              onOpenChange={(open) => handleDialogOpenChange(open, "bit")}
              onSubmit={handleBitSubmit}
              open={openDialogType === "bit" && !unavailable}
              requireParent={createTarget?.requireParent ?? false}
              defaultParentId={createTarget?.parentId ?? null}
            />
            <DeleteConfirmDialog
              onCancel={() => setPendingDelete(null)}
              onConfirm={handleDeleteConfirm}
              pendingDelete={pendingDelete}
            />
            <Dialog
              open={pendingNodeMove !== null}
              onOpenChange={(open) => {
                if (!open) {
                  handleNodeMoveCancel();
                }
              }}
            >
              <DialogContent showCloseButton={false}>
                <DialogHeader>
                  <DialogTitle>
                    {pendingNodeMove
                      ? `Move into '${pendingNodeMove.targetNodeTitle}'?`
                      : "Move item?"}
                  </DialogTitle>
                </DialogHeader>
                <p className="text-sm text-muted-foreground">
                  {pendingNodeMove
                    ? `'${pendingNodeMove.itemTitle}' will be moved into this node.`
                    : ""}
                </p>
                <DialogFooter>
                  <Button
                    onClick={handleNodeMoveCancel}
                    type="button"
                    variant="outline"
                  >
                    Cancel
                  </Button>
                  <Button
                    onClick={() => void handleNodeMoveConfirm()}
                    type="button"
                  >
                    Move
                  </Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
            <Dialog
              open={pendingAncestorMove !== null}
              onOpenChange={(open) => {
                if (!open) {
                  handleAncestorMoveCancel();
                }
              }}
            >
              <DialogContent showCloseButton={false}>
                <DialogHeader>
                  <DialogTitle>
                    {pendingAncestorMove
                      ? `Move to '${pendingAncestorMove.targetNodeTitle}'?`
                      : "Move item?"}
                  </DialogTitle>
                </DialogHeader>
                <p className="text-sm text-muted-foreground">
                  {pendingAncestorMove
                    ? `'${pendingAncestorMove.itemTitle}' will be moved to this location.`
                    : ""}
                </p>
                <DialogFooter>
                  <Button
                    onClick={handleAncestorMoveCancel}
                    type="button"
                    variant="outline"
                  >
                    Cancel
                  </Button>
                  <Button
                    onClick={() => void handleAncestorMoveConfirm()}
                    type="button"
                  >
                    Move
                  </Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
        </main>
      </div>
      </DndContext>
    </DeleteFlowContext.Provider>
  );
}
