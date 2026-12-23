import { closestCenter, pointerWithin, type CollisionDetection, type KeyboardCoordinateGetter, type UniqueIdentifier } from "@dnd-kit/core";
import { isArrowKey, stepCell } from "@/lib/utils/grid-roving";

export type GridDropData =
  | {
      kind: "grid-cell";
      parentId: string | null;
      x: number;
      y: number;
    }
  | {
      kind: "grid-node-drop";
      targetNodeId: string;
      targetNodeTitle?: string;
    }
  | {
      kind: "grid-breadcrumb-drop";
      targetNodeId: string | null;
      targetNodeTitle?: string;
    }
  | {
      kind: "grid-delete-drop";
    };

export type TriageDropData =
  | { kind: "triage-node-zone-drop" }
  | { kind: "triage-bit-zone-drop" }
  | { kind: "triage-remove-drop" }
  | {
      kind: "triage-hierarchy-drop";
      dropId: string;
      parentNodeId: string | null;
      targetNodeLevel: number | null;
      targetTitle: string;
      targetParentPath: string[];
    };

export function isTriageDropData(value: unknown): value is TriageDropData {
  if (typeof value !== "object" || value === null || !("kind" in value)) {
    return false;
  }

  return (
    value.kind === "triage-node-zone-drop" ||
    value.kind === "triage-bit-zone-drop" ||
    value.kind === "triage-remove-drop" ||
    value.kind === "triage-hierarchy-drop"
  );
}

export function getTriageNodeZoneDropId(): string {
  return "triage-node-zone-drop";
}

export function getTriageBitZoneDropId(): string {
  return "triage-bit-zone-drop";
}

export function getTriageRemoveDropId(): string {
  return "triage-remove-drop";
}

export function getTriageHierarchyDropId(targetId: string): string {
  return `triage-hierarchy:${targetId}`;
}

export function isGridDropData(value: unknown): value is GridDropData {
  if (typeof value !== "object" || value === null || !("kind" in value)) {
    return false;
  }

  return (
    (value.kind === "grid-cell" &&
      "parentId" in value &&
      (typeof value.parentId === "string" || value.parentId === null) &&
      "x" in value &&
      typeof value.x === "number" &&
      "y" in value &&
      typeof value.y === "number") ||
    (value.kind === "grid-node-drop" &&
      "targetNodeId" in value &&
      typeof value.targetNodeId === "string") ||
    (value.kind === "grid-breadcrumb-drop" &&
      "targetNodeId" in value &&
      (typeof value.targetNodeId === "string" || value.targetNodeId === null)) ||
    value.kind === "grid-delete-drop"
  );
}

export function getGridCellDropId(parentId: string | null, x: number, y: number): string {
  return `grid-cell:${parentId ?? "root"}:${x}:${y}`;
}

export function getGridNodeDropId(nodeId: string): string {
  return `grid-node-drop:${nodeId}`;
}

export const GRID_BREADCRUMB_DROP_PREFIX = "grid-breadcrumb:";

export function isGridBreadcrumbDropId(id: unknown): boolean {
  return typeof id === "string" && id.startsWith(GRID_BREADCRUMB_DROP_PREFIX);
}

export function getGridBreadcrumbDropId(nodeId: string | null): string {
  return `${GRID_BREADCRUMB_DROP_PREFIX}${nodeId ?? "root"}`;
}

export function getGridDeleteDropId(): string {
  return "grid-delete-drop";
}

type Rects = Pick<Parameters<CollisionDetection>[0], "active" | "collisionRect" | "droppableContainers" | "droppableRects">;

// A Bit card can be wider than its cell and starts at the cell's left edge, so the cell it lands in is
// the one under its first cell's width; its own centre lies over the next cell.
function firstCellOf({ collisionRect, droppableContainers, droppableRects }: Rects) {
  const cell = droppableContainers.find(({ id }) => String(id).startsWith("grid-cell:"));
  const cellWidth = cell && droppableRects.get(cell.id)?.width;
  if (!cellWidth || collisionRect.width <= cellWidth) return collisionRect;
  return { ...collisionRect, width: cellWidth, right: collisionRect.left + cellWidth };
}

/** The cell under the dragged card's first cell. */
const cellUnder = (args: Rects) =>
  closestCenter({ ...args, collisionRect: firstCellOf(args), pointerCoordinates: null }).filter(({ id }) => String(id).startsWith("grid-cell:"));

/** The Node whose card stands in a cell, other than the one being dragged. */
function nodeInCell({ active, droppableContainers, droppableRects }: Rects, cellId: UniqueIdentifier) {
  const cell = droppableRects.get(cellId);
  const own = getGridNodeDropId(String(active.data.current?.id));
  return droppableContainers.find(({ id }) => {
    const rect = String(id).startsWith("grid-node-drop:") && id !== own ? droppableRects.get(id) : undefined;
    if (!cell || !rect) return false;
    const x = rect.left + rect.width / 2;
    const y = rect.top + rect.height / 2;
    return x > cell.left && x < cell.right && y > cell.top && y < cell.bottom;
  });
}

/**
 * The arrows of a keyboard drag on a Grid (SPEC §Item menus and Grid keyboard, "Keyboard drag"): one
 * press takes the card one cell on and it stays at the edges. Where there are no cells, as on the
 * Calendar, they move nothing.
 */
export const gridKeyboardCoordinates: KeyboardCoordinateGetter = (event, { currentCoordinates, context }) => {
  const { active, collisionRect, droppableContainers, droppableRects } = context;
  if (!isArrowKey(event.code)) return;
  event.preventDefault();
  if (!active || !collisionRect) return;
  const rects = { active, collisionRect, droppableContainers: droppableContainers.getEnabled(), droppableRects };
  const [here] = cellUnder(rects);
  const data = droppableContainers.get(here?.id)?.data.current;
  if (!isGridDropData(data) || data.kind !== "grid-cell") return;
  const next = stepCell(data, event.code);
  const from = droppableRects.get(here.id);
  const to = droppableRects.get(getGridCellDropId(data.parentId, next.x, next.y));
  if (!from || !to) return;
  return { x: currentCoordinates.x + to.left - from.left, y: currentCoordinates.y + to.top - from.top };
};

export const gridCollisionDetection: CollisionDetection = (args) => {
  // A drag by keyboard has no pointer: the cell decides, and a Node in it takes the drop as it does by mouse.
  if (args.pointerCoordinates === null) {
    const [cell] = cellUnder(args);
    const node = cell && nodeInCell(args, cell.id);
    return node ? [{ id: node.id, data: { droppableContainer: node } }] : cell ? [cell] : [];
  }

  const pointerCandidates = pointerWithin(args).filter(
    (candidate) =>
      typeof candidate.id === "string" &&
      (candidate.id.startsWith("grid-node-drop:") ||
        isGridBreadcrumbDropId(candidate.id) ||
        candidate.id === "grid-delete-drop"),
  );

  if (pointerCandidates.length > 0) {
    // A Node card can sit under a breadcrumb segment, and pointerWithin orders
    // by corner distance: the visible segment must win over the card below it.
    return [
      ...pointerCandidates.filter((candidate) => isGridBreadcrumbDropId(candidate.id)),
      ...pointerCandidates.filter((candidate) => !isGridBreadcrumbDropId(candidate.id)),
    ];
  }

  return cellUnder(args);
};

export const triageCollisionDetection: CollisionDetection = (args) =>
  pointerWithin(args).filter(
    (candidate) =>
      candidate.id === getTriageNodeZoneDropId() ||
      candidate.id === getTriageBitZoneDropId() ||
      candidate.id === getTriageRemoveDropId() ||
      (typeof candidate.id === "string" &&
        candidate.id.startsWith("triage-hierarchy:")),
  );
