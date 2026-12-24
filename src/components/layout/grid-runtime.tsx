"use client";

import { DndContext } from "@dnd-kit/core";
import { useParams, useSearchParams } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { DeepestNotice } from "@/components/grid/deepest-notice";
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
import { GRID_UNAVAILABLE } from "@/lib/copy/feedback";
import { isDialogLayerOpen } from "@/lib/dialog-layer";
import { gridCollisionDetection } from "@/lib/grid-dnd";
import { ADD_BUTTON, isFocusFree, returnFocus } from "@/lib/grid-stop";
import { cn } from "@/lib/utils";
import { createTargetFor } from "@/lib/utils/create-target";
import { gridPage } from "@/stores/grid-focus-store";
import { useQuickCaptureStore } from "@/stores/quick-capture-store";
import { useToastAnchorStore } from "@/stores/toast-anchor-store";
import type { Node } from "@/types";
import { AddFlowProvider } from "./add-flow-context";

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
  const { moveToTrash } = useGridActions();
  const openCreateDialog = useQuickCaptureStore((state) => state.openCreateDialog);
  const [breadcrumbHeld, setBreadcrumbHeld] = useState(false);
  const clusterRef = useRef<HTMLDivElement>(null);
  // The card dropped on a Node or a breadcrumb segment, which asks before it moves.
  const moveOpener = useRef<Element | null>(null);
  const activeOverlay = useQuickCaptureStore((state) => state.activeOverlay);
  const setActiveOverlay = useQuickCaptureStore((state) => state.setActiveOverlay);
  const closeAll = useQuickCaptureStore((state) => state.closeAll);
  const openIdeaWindow = useQuickCaptureStore((state) => state.openIdeaWindow);
  const setToastBreadcrumbBottom = useToastAnchorStore(
    (state) => state.setBreadcrumbBottom,
  );
  const setToastDragActive = useToastAnchorStore((state) => state.setDragActive);
  const resetToastAnchor = useToastAnchorStore((state) => state.reset);

  const searchParams = useSearchParams();
  // Everything `isDialogLayerOpen` reads that is not in the DOM: the unavailable screen asks its
  // focus rule again when one of them changes.
  const isCreateOpen = useQuickCaptureStore((state) => state.createDialog !== null);
  const layerKey = `${activeOverlay ?? ""}|${searchParams.has("bit")}|${isCreateOpen}`;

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
    hideBreadcrumb: dismissBreadcrumb,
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

  // When the screen appears, the `+` surface and the move confirmations close: no write starts from it
  // (ST16, ST30, ST38); the create dialogs' host closes its own. Not `closeAll`, which would also close
  // the idea window; that one writes to the Inbox and stays.
  useEffect(() => {
    if (unavailable && activeOverlay === "entry") setActiveOverlay(null);
  }, [unavailable, activeOverlay, setActiveOverlay]);
  // Move confirmations close through their cancel handlers so the drag state rolls back.
  useEffect(() => {
    if (!unavailable) return;
    if (pendingNodeMove !== null) handleNodeMoveCancel();
    if (pendingAncestorMove !== null) handleAncestorMoveCancel();
  }, [unavailable, pendingNodeMove, pendingAncestorMove, handleNodeMoveCancel, handleAncestorMoveCancel]);

  // A confirmed move takes the card away while its question is still open, so what had the focus may be gone.
  function returnToGrid(event: Event) {
    event.preventDefault();
    if (isFocusFree()) returnFocus(moveOpener.current);
  }

  // Until the routed Node is read the request names it, and the owner of the create judges it.
  function openCreate(kind: "node" | "bit", cell?: { x: number; y: number }) {
    const at = cell && { cell, returnTo: { page: gridPage(nodeId), ...cell } };
    const target = createTarget ?? { parentId: nodeId, level: displayLevel, requireParent: false };
    const grid = { id: target.parentId, level: target.level };
    const parentId = target.requireParent ? null : target.parentId;
    openCreateDialog(kind === "node" ? { kind, grid, ...at } : { kind, grid, parentId, ...at }, cell ? null : document.querySelector(ADD_BUTTON));
  }

  return (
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
          moveOpener.current = document.activeElement;
          const dropped = await handleDragEnd(event);
          if (dropped) await moveToTrash(dropped);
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
            onScratch={() => openIdeaWindow(document.querySelector(ADD_BUTTON))}
            onCreateNode={() => {
              closeAll();
              openCreate("node");
            }}
            onCreateBit={() => {
              closeAll();
              openCreate("bit");
            }}
          />
          <main
            className="relative ml-12 flex-1 overflow-hidden"
            data-level={displayLevel}
            data-testid="display-level"
          >
            <DeepestNotice nodeId={showsBreadcrumb && isLeafLevel ? nodeId : null} recheckKey={layerKey} />
            <AddFlowProvider
              openAddAtCell={(kind, x, y) => openCreate(kind, { x, y })}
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
            <Dialog
              open={pendingNodeMove !== null}
              onOpenChange={(open) => {
                if (!open) {
                  handleNodeMoveCancel();
                }
              }}
            >
              <DialogContent onCloseAutoFocus={returnToGrid} showCloseButton={false}>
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
                    variant="normal"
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
              <DialogContent onCloseAutoFocus={returnToGrid} showCloseButton={false}>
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
                    variant="normal"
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
  );
}
