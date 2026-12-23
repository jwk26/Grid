"use client";

import { useDndContext, useDraggable, useDroppable } from "@dnd-kit/core";
import { AnimatePresence, motion, useIsPresent } from "motion/react";
import { usePathname, useRouter } from "next/navigation";
import { useRef, type ReactNode } from "react";
import { BitCard } from "@/components/grid/bit-card";
import { GridCell } from "@/components/grid/grid-cell";
import { openMenuByKey } from "@/components/grid/item-menu";
import { NodeCard } from "@/components/grid/node-card";
import { creationVariants } from "@/lib/animations/grid";
import { GRID_COLS, GRID_ROWS } from "@/lib/constants";
import { getGridCellDropId, getGridNodeDropId, isGridBreadcrumbDropId } from "@/lib/grid-dnd";
import { cn } from "@/lib/utils";
import { useAgingInputs } from "@/hooks/use-aging-inputs";
import { useScreenCopy } from "@/components/layout/redrawn-screen";
import { useGridData } from "@/hooks/use-grid-data";
import { useGridRovingFocus } from "@/hooks/use-grid-roving-focus";
import { isPromoting, useIsPromoting } from "@/hooks/use-promote-bit";
import { wantWindowFocus } from "@/lib/bit-window-focus";
import { GRID_COPY } from "@/lib/copy/grid";
import { fill } from "@/lib/copy/resource";
import { enterGrid, GRID_TITLE_ID } from "@/lib/grid-stop";
import { gridPage, useIsStopCell } from "@/stores/grid-focus-store";
import { useEditModeStore } from "@/stores/edit-mode-store";
import { resolveAgingState } from "@/lib/utils/aging";
import type { AgingState, Bit, Node } from "@/types";

type GridItem = Node | Bit;

function isNodeItem(item: GridItem): item is Node {
  return "level" in item;
}

function toTranslateStyle(transform: { x: number; y: number } | null | undefined) {
  if (!transform) {
    return undefined;
  }

  return { transform: `translate3d(${transform.x}px, ${transform.y}px, 0)` };
}

/** The `tabIndex` of a card's stop: 0 on the page's one Tab stop; a card that is fading out is none. */
function useStopTabIndex({ parentId, x, y }: { parentId: string | null; x: number; y: number }): 0 | -1 {
  const isStop = useIsStopCell(gridPage(parentId), x, y);
  const isPresent = useIsPresent();
  return isStop && isPresent ? 0 : -1;
}

function GridDropCell({
  children,
  isEditMode,
  isEmpty,
  onAddClick,
  parentId,
  x,
  y,
}: {
  children: ReactNode;
  isEditMode: boolean;
  isEmpty: boolean;
  onAddClick?: () => void;
  parentId: string | null;
  x: number;
  y: number;
}) {
  const { isOver, setNodeRef } = useDroppable({
    id: getGridCellDropId(parentId, x, y),
    data: { kind: "grid-cell", parentId, x, y },
  });
  const isStop = useIsStopCell(gridPage(parentId), x, y);
  const { emptyCell } = useScreenCopy(GRID_COPY);

  return (
    <div
      ref={setNodeRef}
      className="grid-cell-container relative h-full rounded-md"
      data-grid-cell={`${x},${y}`}
      role="gridcell"
      // Empty, the cell itself is the stop; otherwise its card is. The cell can hold the focus all the
      // same: when a card arrives in a focused cell, the browser would drop the focus before it is passed on.
      aria-label={isEmpty ? fill(emptyCell, { r: y + 1, c: x + 1 }) : undefined}
      data-grid-stop={isEmpty ? "" : undefined}
      tabIndex={isEmpty && isStop ? 0 : -1}
    >
      <GridCell
        isDragOver={isOver}
        isEditMode={isEditMode}
        isEmpty={isEmpty}
        isStop={isEmpty && isStop}
        onAddClick={onAddClick}
        x={x}
        y={y}
      >
        {children}
      </GridCell>
    </div>
  );
}

function DraggableNodeCard({
  agingState,
  isEditMode,
  node,
  onClick,
  onDelete,
  onEdit,
  onEnter,
}: {
  agingState: AgingState;
  isEditMode: boolean;
  node: Node;
  onClick: () => void;
  onEdit: () => void;
  onEnter: () => void;
  onDelete?: () => void;
}) {
  const tabIndex = useStopTabIndex(node);
  const { attributes, isDragging, listeners, setNodeRef: setDragNodeRef, transform } = useDraggable({
    id: `draggable-${node.id}`,
    data: {
      id: node.id,
      type: "node",
      parentId: node.parentId ?? undefined,
      title: node.title,
      builtIn: node.systemRole !== null,
    },
  });
  const { setNodeRef: setDropNodeRef } = useDroppable({
    id: getGridNodeDropId(node.id),
    data: {
      kind: "grid-node-drop",
      targetNodeId: node.id,
      targetNodeTitle: node.title,
    },
  });

  const setNodeRef = (element: HTMLDivElement | null) => {
    setDragNodeRef(element);
    setDropNodeRef(element);
  };

  return (
    <div
      ref={setNodeRef}
      className={cn(
        "h-full cursor-grab rounded-xl outline-none active:cursor-grabbing",
      )}
      data-grid-item="true"
      data-grid-stop={node.id}
      data-drag-active={isDragging ? "true" : undefined}
      style={toTranslateStyle(transform)}
      {...attributes}
      {...listeners}
      aria-label={node.title}
      tabIndex={tabIndex}
    >
      <NodeCard
        agingState={agingState}
        isEditMode={isEditMode}
        isDragging={isDragging}
        menu={{ onEdit, onEnter }}
        node={node}
        onClick={onClick}
        onDelete={onDelete}
      />
    </div>
  );
}

function DraggableBitCard({
  agingState,
  bit,
  onClick,
  onDelete,
  onEdit,
  onEnter,
  parentColor,
  parentLevel,
}: {
  agingState: AgingState;
  bit: Bit;
  onClick: () => void;
  onEdit: () => void;
  onEnter: () => void;
  parentLevel: number;
  onDelete?: () => void;
  parentColor: string;
}) {
  // A Bit whose promotion waits for its answer stays in its cell.
  const busy = useIsPromoting(bit.id);
  const tabIndex = useStopTabIndex(bit);
  const { attributes, isDragging, listeners, setNodeRef, transform } = useDraggable({
    id: `draggable-${bit.id}`,
    disabled: busy,
    data: {
      id: bit.id,
      type: "bit",
      parentId: bit.parentId ?? undefined,
      title: bit.title,
    },
  });

  return (
    <div className="flex h-full items-center overflow-visible">
      <BitCard
        {...attributes}
        {...listeners}
        agingState={agingState}
        aria-label={bit.title}
        bit={bit}
        chunkStats={{ completed: 0, total: 0 }}
        data-drag-active={isDragging ? "true" : undefined}
        data-grid-item="true"
        data-grid-stop={bit.id}
        isDragging={isDragging}
        menu={{ onEdit, onEnter, parentLevel }}
        onClick={onClick}
        onDelete={onDelete}
        parentColor={parentColor}
        ref={setNodeRef}
        style={toTranslateStyle(transform)}
        tabIndex={tabIndex}
      />
    </div>
  );
}

export function GridView({
  parentId,
  level,
  parentColor = "hsl(221, 83%, 53%)",
  onAddAtCell,
  onDelete,
  onNodeEditClick,
}: {
  parentId: string | null;
  level: number;
  parentColor?: string;
  onAddAtCell?: (x: number, y: number) => void;
  onDelete?: (item: { id: string; type: "node" | "bit" }) => void;
  onNodeEditClick?: (node: Node) => void;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const { nodes, bits } = useGridData(parentId);
  const agingInputs = useAgingInputs();
  const isEditMode = useEditModeStore((state) => state.isEditMode);
  const { active, over } = useDndContext();
  // A Bit over Home is refused, so the grid is not marked for it either.
  const bitOverHome =
    (active?.data?.current as { type?: string } | undefined)?.type === "bit" &&
    (over?.data?.current as { targetNodeId?: string | null } | undefined)?.targetNodeId === null;
  const isOverBreadcrumb = isGridBreadcrumbDropId(over?.id) && !bitOverHome;
  const itemsByPosition = new Map<string, GridItem>();

  for (const item of nodes) {
    itemsByPosition.set(`${item.x},${item.y}`, item);
  }

  for (const item of bits) {
    itemsByPosition.set(`${item.x},${item.y}`, item);
  }

  const gridRef = useRef<HTMLDivElement>(null);
  const openItem = (item: GridItem) => {
    if (!isNodeItem(item)) router.push(`${pathname}?bit=${item.id}`);
    else if (isEditMode && onNodeEditClick) onNodeEditClick(item);
    else router.push(`/grid/${item.id}`);
  };
  // Opened by key, what opens takes the focus.
  const enterItem = (item: GridItem) => {
    if (!isNodeItem(item)) wantWindowFocus(item.id, "window");
    else if (item.systemRole === null && !isEditMode) enterGrid(parentId, item.id);
    openItem(item);
  };
  const trashItem = (item: GridItem) => onDelete?.({ id: item.id, type: isNodeItem(item) ? "node" : "bit" });
  const gridKeys = useGridRovingFocus<GridItem>(gridRef, {
    parentId,
    itemAt: ({ x, y }) => itemsByPosition.get(`${x},${y}`),
    onOpen: enterItem,
    onMenu: (item) => openMenuByKey(gridRef.current?.querySelector(`[data-item-id="${item.id}"]`) ?? null),
    onTrash: trashItem,
    isBusy: (item) => isPromoting(item.id),
    draggedId: (active?.data?.current as { id?: string } | undefined)?.id ?? null,
    isEditMode,
  });

  return (
    <div
      className="relative h-full w-full"
      data-dragging={active ? "true" : undefined}
      data-over-breadcrumb={active && isOverBreadcrumb ? "true" : undefined}
      style={{ backgroundColor: `hsl(var(--grid-bg-l${Math.min(level, 3)}))` }}
    >
      <div
        ref={gridRef}
        className="grid h-full w-full gap-[var(--grid-gap)]"
        data-level={level}
        role="grid"
        // The page's own heading, which both Grid pages draw.
        aria-labelledby={GRID_TITLE_ID}
        {...gridKeys}
        style={{
          gridTemplateColumns: `repeat(${GRID_COLS}, minmax(0, 1fr))`,
          gridTemplateRows: `repeat(${GRID_ROWS}, minmax(0, 1fr))`,
        }}
      >
        {Array.from({ length: GRID_ROWS }, (_, y) => (
          <div key={y} className="contents" role="row">
            {Array.from({ length: GRID_COLS }, (_, x) => {
              const positionKey = `${x},${y}`;
              const item = itemsByPosition.get(positionKey);
              const content = (
                <AnimatePresence initial={false}>
                  {item !== undefined && isNodeItem(item) ? (
                    <motion.div
                      key={item.id}
                      animate="animate"
                      className="h-full"
                      exit="exit"
                      initial="initial"
                      variants={creationVariants}
                    >
                      <DraggableNodeCard
                        agingState={resolveAgingState(agingInputs.get(item.id))}
                        isEditMode={isEditMode}
                        node={item}
                        onClick={() => openItem(item)}
                        onEnter={() => enterItem(item)}
                        onDelete={() => trashItem(item)}
                        onEdit={() => onNodeEditClick?.(item)}
                      />
                    </motion.div>
                  ) : null}
                  {item !== undefined && !isNodeItem(item) ? (
                    <motion.div
                      key={item.id}
                      animate="animate"
                      className="h-full"
                      exit="exit"
                      initial="initial"
                      variants={creationVariants}
                    >
                      <DraggableBitCard
                        agingState={resolveAgingState(agingInputs.get(item.id))}
                        bit={item}
                        onClick={() => openItem(item)}
                        onEnter={() => enterItem(item)}
                        onDelete={() => trashItem(item)}
                        onEdit={() => {
                          wantWindowFocus(item.id, "title");
                          router.push(`${pathname}?bit=${item.id}`);
                        }}
                        parentColor={parentColor}
                        parentLevel={level - 1}
                      />
                    </motion.div>
                  ) : null}
                </AnimatePresence>
              );

              return (
                <GridDropCell
                  key={positionKey}
                  isEditMode={isEditMode}
                  isEmpty={item === undefined}
                  onAddClick={onAddAtCell ? () => onAddAtCell(x, y) : undefined}
                  parentId={parentId}
                  x={x}
                  y={y}
                >
                  {content}
                </GridDropCell>
              );
            })}
          </div>
        ))}
      </div>
    </div>
  );
}
