"use client";

import { useDndContext, useDraggable, useDroppable } from "@dnd-kit/core";
import { AnimatePresence, motion, useIsPresent, useReducedMotion } from "motion/react";
import { usePathname, useRouter } from "next/navigation";
import { useId, useRef, type CSSProperties, type MouseEvent, type ReactNode } from "react";
import { BitCard } from "@/components/grid/bit-card";
import { CellKeyMenu, CellPointerMenu, openCellMenuAt, type CreateKind } from "@/components/grid/cell-menu";
import { useCardTooltips } from "@/components/grid/cut-title-tooltip";
import { DragNotes, DragPlaces, type CardPlace } from "@/components/grid/drag-signals";
import { GridCell } from "@/components/grid/grid-cell";
import { openMenuByKey } from "@/components/grid/item-menu";
import { NodeCard } from "@/components/grid/node-card";
import { openQuickAddAt, QuickAdd, useQuickAddPress } from "@/components/grid/quick-add-field";
import { cardVariants } from "@/lib/animations/grid";
import { GRID_COLS, GRID_ROWS } from "@/lib/constants";
import { getGridCellDropId, getGridNodeDropId, isGridBreadcrumbDropId } from "@/lib/grid-dnd";
import { useAgingInputs } from "@/hooks/use-aging-inputs";
import type { StepCount } from "@/hooks/use-card-counts";
import { useCardSpans } from "@/hooks/use-card-spans";
import { useDrawnBefore } from "@/hooks/use-drawn-before";
import { useDropAnswer } from "@/hooks/use-drop-answer";
import { useGridCards } from "@/hooks/use-grid-cards";
import { useGridOpening } from "@/hooks/use-grid-opening";
import { useNow } from "@/hooks/use-now";
import { RedrawnScreen, useScreenCopy } from "@/components/layout/redrawn-screen";
import { useGridRovingFocus } from "@/hooks/use-grid-roving-focus";
import { isPromoting, useIsPromoting } from "@/hooks/use-promote-bit";
import { wantWindowFocus } from "@/lib/bit-window-focus";
import { useQuickCaptureStore } from "@/stores/quick-capture-store";
import { GRID_COPY } from "@/lib/copy/grid";
import { MOVE_COPY } from "@/lib/copy/move";
import { fill } from "@/lib/copy/resource";
import { enterGrid, GRID_TITLE_ID } from "@/lib/grid-stop";
import { holdToOpenMenu } from "@/lib/touch-hold";
import { useCellMenu } from "@/stores/cell-menu-store";
import { useLanguage } from "@/stores/locale-store";
import { useIsNew, useNewItemsOf } from "@/stores/new-items-store";
import { gridPage, useIsStopCell } from "@/stores/grid-focus-store";
import { getCardMoments, resolveAgingState } from "@/lib/utils/aging";
import { taskCardCells } from "@/lib/utils/cell-span";
import type { Cell } from "@/lib/utils/grid-roving";
import type { NodeCount } from "@/lib/utils/completion";
import { getProjectCardContent } from "@/lib/utils/project-card";
import { getTaskCardContent } from "@/lib/utils/task-card";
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
  isEmpty,
  onCreate,
  onPointerMenu,
  parentId,
  parentLevel,
  x,
  y,
}: {
  children: ReactNode;
  isEmpty: boolean;
  onCreate: (kind: CreateKind, x: number, y: number) => void;
  /** A right-click or a long press on the empty cell. */
  onPointerMenu: (cell: { x: number; y: number }, at: MouseEvent) => void;
  parentId: string | null;
  parentLevel: number | null;
  x: number;
  y: number;
}) {
  const { setNodeRef } = useDroppable({
    id: getGridCellDropId(parentId, x, y),
    data: { kind: "grid-cell", parentId, x, y },
  });
  const isStop = useIsStopCell(gridPage(parentId), x, y);
  const openBy = useCellMenu(x, y);
  const name = fill(useScreenCopy(GRID_COPY).emptyCell, { r: y + 1, c: x + 1 });

  return (
    <div
      ref={setNodeRef}
      className="grid-cell-container relative h-full"
      data-grid-cell={`${x},${y}`}
      role="gridcell"
      // Empty, the cell itself is the stop; otherwise its card is. The cell can hold the focus all the
      // same: when a card arrives in a focused cell, the browser would drop the focus before it is passed on.
      aria-label={isEmpty ? name : undefined}
      data-grid-stop={isEmpty ? "" : undefined}
      data-menu-open={isEmpty && openBy !== null ? "" : undefined}
      onContextMenu={(event) => {
        // A card that is fading out has opened its own.
        if (!isEmpty || event.defaultPrevented) return;
        event.preventDefault();
        onPointerMenu({ x, y }, event);
      }}
      onPointerDown={(event) => {
        // Not a press in the menu, whose events bubble through React.
        if (isEmpty && event.currentTarget.contains(event.target as Element)) holdToOpenMenu(event.nativeEvent);
      }}
      tabIndex={isEmpty && isStop ? 0 : -1}
    >
      <GridCell isMarked={isEmpty && (isStop || openBy !== null)} x={x} y={y}>
        {children}
      </GridCell>
      {(isEmpty && isStop) || openBy === "keys" ? (
        <CellKeyMenu name={name} onCreate={onCreate} page={gridPage(parentId)} parentLevel={parentLevel} x={x} y={y} />
      ) : null}
    </div>
  );
}

/**
 * The id a card is registered under for a drag. A refused move shows the card in both cells for a moment, and the
 * library keeps one card for each id: the one that fades out has its own, or it would take the other's with it.
 */
const dragIdOf = (itemId: string, isPresent: boolean): string => `${isPresent ? "draggable" : "leaving"}-${itemId}`;

function DraggableNodeCard({
  agingState,
  count,
  isBlinking,
  node,
  now,
  onClick,
  onEdit,
  onEnter,
}: {
  agingState: AgingState;
  count: NodeCount | undefined;
  isBlinking: boolean;
  node: Node;
  now: number;
  onClick: () => void;
  onEdit: () => void;
  onEnter: () => void;
}) {
  const tabIndex = useStopTabIndex(node);
  const tooltips = useCardTooltips();
  const isNew = useIsNew(node.id, node.parentId);
  const isPresent = useIsPresent();
  const { attributes, isDragging, listeners, setNodeRef: setDragNodeRef, transform } = useDraggable({
    id: dragIdOf(node.id, isPresent),
    data: {
      id: node.id,
      type: "node",
      parentId: node.parentId ?? undefined,
      title: node.title,
      x: node.x,
      y: node.y,
      builtIn: node.systemRole !== null,
    },
    attributes: { roleDescription: useScreenCopy(MOVE_COPY).card },
  });
  // What the card says besides its title; the library's id, whose text tells how to move it, comes after.
  const textId = useId();
  const { due, progress } = getProjectCardContent(node, count, now, useLanguage());
  const described = [due && `${textId}-due`, progress && `${textId}-progress`, attributes["aria-describedby"]].filter(Boolean).join(" ");
  const { setNodeRef: setDropNodeRef } = useDroppable({
    id: isPresent ? getGridNodeDropId(node.id) : dragIdOf(node.id, false),
    disabled: !isPresent,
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
      className="h-full cursor-grab outline-none active:cursor-grabbing"
      data-grid-item="true"
      data-grid-stop={node.id}
      data-drag-active={isDragging ? "true" : undefined}
      style={toTranslateStyle(transform)}
      {...attributes}
      {...listeners}
      aria-describedby={described}
      aria-label={node.title}
      onBlur={tooltips.onCardBlur}
      onFocus={tooltips.onCardFocus}
      tabIndex={tabIndex}
    >
      <NodeCard
        agingState={agingState}
        count={count}
        isBlinking={isBlinking}
        isDragging={isDragging}
        isNew={isNew}
        menu={{ onEdit, onEnter }}
        node={node}
        now={now}
        onClick={onClick}
        textId={textId}
        tooltips={tooltips}
      />
    </div>
  );
}

function DraggableBitCard({
  agingState,
  bit,
  cells,
  isBlinking,
  isRefusing,
  now,
  onClick,
  onEdit,
  onEnter,
  parentLevel,
  steps,
}: {
  agingState: AgingState;
  bit: Bit;
  /** How many cells it covers, its own included. */
  cells: number;
  isBlinking: boolean;
  /** A dragged card is over it, and it takes none. */
  isRefusing: boolean;
  now: number;
  onClick: () => void;
  onEdit: () => void;
  onEnter: () => void;
  parentLevel: number;
  steps: StepCount | undefined;
}) {
  // A Bit whose promotion waits for its answer stays in its cell.
  const busy = useIsPromoting(bit.id);
  const tabIndex = useStopTabIndex(bit);
  const isNew = useIsNew(bit.id, bit.parentId);
  const isPresent = useIsPresent();
  const { attributes, isDragging, listeners, setNodeRef, transform } = useDraggable({
    id: dragIdOf(bit.id, isPresent),
    disabled: busy,
    data: {
      id: bit.id,
      type: "bit",
      parentId: bit.parentId ?? undefined,
      title: bit.title,
      x: bit.x,
      y: bit.y,
    },
    attributes: { roleDescription: useScreenCopy(MOVE_COPY).card },
  });

  return (
    <div data-cells={cells} data-refusing={isRefusing ? "" : undefined} data-slot="task-place" style={{ "--task-cells": cells } as CSSProperties}>
      <BitCard
        {...attributes}
        {...listeners}
        agingState={agingState}
        aria-label={bit.title}
        bit={bit}
        isBlinking={isBlinking}
        isNew={isNew}
        now={now}
        steps={steps}
        data-drag-active={isDragging ? "true" : undefined}
        data-grid-item="true"
        data-grid-stop={bit.id}
        isDragging={isDragging}
        menu={{ onEdit, onEnter, parentLevel }}
        onClick={onClick}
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
  onAddAtCell,
  onDelete,
}: {
  parentId: string | null;
  level: number;
  /** Opens the create window for that kind for an empty cell, from the cell's menu. */
  onAddAtCell?: (kind: CreateKind, x: number, y: number) => void;
  onDelete?: (item: { id: string; type: "node" | "bit" }) => void;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const openEditWindow = useQuickCaptureStore((state) => state.openEditWindow);
  const { items: { nodes, bits }, nodes: counts, steps, isLoading, isFailed } = useGridCards(parentId);
  const agingInputs = useAgingInputs();
  const now = useNow(getCardMoments([...nodes, ...bits], agingInputs));
  const { isOpened, blinking } = useGridOpening({ page: gridPage(parentId), nodes, bits, isLoading, counts, isFailed, now });
  useNewItemsOf(parentId, [...nodes, ...bits].map(({ id }) => id));
  const isReduced = useReducedMotion();
  const ids = [...nodes, ...bits].map(({ id }) => id);
  const drawnBefore = useDrawnBefore(ids);
  const here: ReadonlySet<string> = new Set(ids);
  const variantsOf = (id: string) => (isReduced ? undefined : cardVariants(id));
  // The cards that a Grid opens with do not move; one that comes later grows in.
  const initialOf = (id: string) => (isOpened && !drawnBefore.has(id) ? "initial" : false);
  const { active, activatorEvent, over } = useDndContext();
  const answer = useDropAnswer();
  // Over a segment that takes the card, which turns translucent there.
  const isOverBreadcrumb = answer?.kind === "into" && isGridBreadcrumbDropId(over?.id);
  const itemsByPosition = new Map<string, GridItem>();

  for (const item of nodes) {
    itemsByPosition.set(`${item.x},${item.y}`, item);
  }

  for (const item of bits) {
    itemsByPosition.set(`${item.x},${item.y}`, item);
  }

  const gridRef = useRef<HTMLDivElement>(null);
  // The cards speak the device language, whatever is around the Grid.
  const language = useLanguage();
  const { cellWidth, needs } = useCardSpans(
    gridRef,
    JSON.stringify([language, ...bits.map((bit) => [bit.id, bit.title, bit.priority, getTaskCardContent(bit, now, language).due?.text])]),
  );
  /** One cell until it is measured, which is before it is painted. */
  const cellsOf = ({ id, x, y }: Bit) => {
    const need = needs.get(id);
    return need === undefined ? 1 : taskCardCells({ need, cellWidth, x, isTaken: (column) => itemsByPosition.has(`${column},${y}`) });
  };
  const isByKey = activatorEvent?.type === "keydown";
  const draggedId = (active?.data?.current as { id?: string } | undefined)?.id ?? null;
  const dragged = draggedId === null ? undefined : [...nodes, ...bits].find(({ id }) => id === draggedId);
  const placeOf = (item: GridItem): CardPlace =>
    isNodeItem(item)
      ? { cell: { x: item.x, y: item.y }, kind: "node", cells: 1, hasSteps: false }
      : { cell: { x: item.x, y: item.y }, kind: "bit", cells: cellsOf(item), hasSteps: (steps.get(item.id)?.total ?? 0) > 0 };
  /** The dragged card's place in another cell: its own old one is free then. */
  const placeAt = (item: GridItem, cell: Cell): CardPlace => {
    const need = isNodeItem(item) ? undefined : needs.get(item.id);
    const isTaken = (column: number) => (itemsByPosition.get(`${column},${cell.y}`)?.id ?? item.id) !== item.id;
    return { ...placeOf(item), cell, cells: need ? taskCardCells({ need, cellWidth, x: cell.x, isTaken }) : 1 };
  };
  const signals = signalsOf();
  function signalsOf() {
    if (!dragged) return null;
    const home = placeOf(dragged);
    const cell = answer && "cell" in answer ? answer.cell : null;
    const standing = cell && itemsByPosition.get(`${cell.x},${cell.y}`);
    const isCovered =
      answer?.kind === "move" &&
      bits.some((bit) => bit.id !== dragged.id && bit.y === answer.cell.y && bit.x < answer.cell.x && answer.cell.x < bit.x + cellsOf(bit));
    const target =
      answer?.kind === "move"
        ? placeAt(dragged, answer.cell)
        : answer?.kind === "origin"
          ? home
          : answer?.kind === "into" && standing
            ? placeOf(standing)
            : null;
    const taken = answer?.kind === "taken" && standing ? placeOf(standing) : null;
    return {
      origin: answer?.kind === "origin" ? null : home,
      target: isCovered ? null : target,
      over: isCovered ? target : null,
      taken,
      pill: taken ? ({ word: "taken", at: taken } as const) : answer?.kind === "into" && target ? ({ word: "into", at: target } as const) : null,
      keys: isByKey && cell ? (taken ?? target ?? { ...home, kind: "node", cells: 1, cell }) : null,
    };
  }
  const pointerMenuRef = useRef<HTMLSpanElement>(null);
  const parentLevel = parentId === null ? null : level - 1;
  const createAt = (kind: CreateKind, x: number, y: number) => onAddAtCell?.(kind, x, y);
  const openItem = (item: GridItem) => {
    if (!isNodeItem(item)) router.push(`${pathname}?bit=${item.id}`);
    else router.push(`/grid/${item.id}`);
  };
  // Opened by key, what opens takes the focus.
  const enterItem = (item: GridItem) => {
    if (!isNodeItem(item)) wantWindowFocus(item.id, "window");
    else if (item.systemRole === null) enterGrid(parentId, item.id);
    openItem(item);
  };
  const onCellClick = useQuickAddPress(gridPage(parentId));
  const trashItem = (item: GridItem) => onDelete?.({ id: item.id, type: isNodeItem(item) ? "node" : "bit" });
  const gridKeys = useGridRovingFocus<GridItem>(gridRef, {
    parentId,
    itemAt: ({ x, y }) => itemsByPosition.get(`${x},${y}`),
    onOpen: enterItem,
    onMenu: ({ x, y }, item) =>
      openMenuByKey(gridRef.current?.querySelector(item ? `[data-item-id="${item.id}"]` : `[data-grid-cell="${x},${y}"]`) ?? null),
    onAdd: (cell) => openQuickAddAt({ ...cell, page: gridPage(parentId) }),
    onTrash: trashItem,
    isBusy: (item) => isPromoting(item.id),
    draggedId,
  });

  const host = (
    <div
      className="relative h-full w-full"
      data-grid-host=""
      data-dragging={active ? "true" : undefined}
      data-drag-by={active ? (isByKey ? "key" : "pointer") : undefined}
      data-drag-top={isByKey && signals?.keys?.cell.y === 0 ? "" : undefined}
      data-drop={active ? answer?.kind : undefined}
      data-over-breadcrumb={active && isOverBreadcrumb ? "true" : undefined}
    >
      {signals ? <DragPlaces origin={signals.origin} target={signals.target} /> : null}
      <div
        ref={gridRef}
        className="grid h-full w-full"
        data-grid-page={gridPage(parentId)}
        data-level={level}
        role="grid"
        // The page's own heading, which both Grid pages draw.
        aria-labelledby={GRID_TITLE_ID}
        {...gridKeys}
        onClick={onCellClick}
        // The cells and cards open menus of their own; between them there is none to open, and the browser's
        // stays away. The quick-add field lies outside this element and keeps it, for its Paste.
        onContextMenu={(event) => event.preventDefault()}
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
                <AnimatePresence custom={here} initial={false}>
                  {item !== undefined && isNodeItem(item) ? (
                    <motion.div
                      key={item.id}
                      animate="animate"
                      className="h-full"
                      exit="exit"
                      initial={initialOf(item.id)}
                      variants={variantsOf(item.id)}
                    >
                      <DraggableNodeCard
                        agingState={resolveAgingState(agingInputs.get(item.id), now)}
                        count={counts.get(item.id)}
                        isBlinking={blinking.has(item.id)}
                        node={item}
                        now={now}
                        onClick={() => openItem(item)}
                        onEnter={() => enterItem(item)}
                        onEdit={() => openEditWindow({ kind: "node", ...item })}
                      />
                    </motion.div>
                  ) : null}
                  {item !== undefined && !isNodeItem(item) ? (
                    <motion.div
                      key={item.id}
                      animate="animate"
                      className="h-full"
                      exit="exit"
                      initial={initialOf(item.id)}
                      variants={variantsOf(item.id)}
                    >
                      <DraggableBitCard
                        agingState={resolveAgingState(agingInputs.get(item.id), now)}
                        bit={item}
                        cells={cellsOf(item)}
                        isBlinking={blinking.has(item.id)}
                        isRefusing={answer?.kind === "taken" && answer.by.id === item.id}
                        now={now}
                        onClick={() => openItem(item)}
                        onEnter={() => enterItem(item)}
                        onEdit={() => openEditWindow({ kind: "bit", ...item })}
                        parentLevel={level - 1}
                        steps={steps.get(item.id)}
                      />
                    </motion.div>
                  ) : null}
                </AnimatePresence>
              );

              return (
                <GridDropCell
                  key={positionKey}
                  isEmpty={item === undefined}
                  onCreate={createAt}
                  onPointerMenu={(cell, at) => openCellMenuAt(pointerMenuRef.current, { ...cell, page: gridPage(parentId) }, at)}
                  parentId={parentId}
                  parentLevel={parentLevel}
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
      {signals ? <DragNotes keys={signals.keys} over={signals.over} pill={signals.pill} taken={signals.taken} /> : null}
      <QuickAdd isTaken={(x, y) => itemsByPosition.has(`${x},${y}`)} parentId={parentId} />
      <CellPointerMenu key={gridPage(parentId)} ref={pointerMenuRef} onCreate={createAt} page={gridPage(parentId)} parentLevel={parentLevel} />
    </div>
  );

  return (
    <RedrawnScreen>
      <div
        className="h-full w-full"
        data-slot="grid-frame"
        // Around the cells there is no menu to open either; the quick-add field inside keeps the browser's.
        onContextMenu={(event) => {
          if (event.target === event.currentTarget) event.preventDefault();
        }}
        style={{ "--card-ground": `hsl(var(--grid-bg-l${Math.min(level, 3)}))`, backgroundColor: "var(--card-ground)" } as CSSProperties}
      >
        {host}
      </div>
    </RedrawnScreen>
  );
}
