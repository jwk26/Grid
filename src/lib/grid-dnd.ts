import { closestCenter, pointerWithin, type CollisionDetection, type KeyboardCoordinateGetter, type Modifier } from "@dnd-kit/core";
import { isInSight } from "@/lib/dnd-sight";
import { railPlaceAt } from "@/lib/favorite-places";
import { railEdge } from "@/lib/rail-edge";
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
      kind: "grid-favorite-drop";
      /** Among the Favorites, from 0. */
      place: number;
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
    (value.kind === "grid-favorite-drop" && "place" in value && typeof value.place === "number")
  );
}

export function getGridCellDropId(parentId: string | null, x: number, y: number): string {
  return `grid-cell:${parentId ?? "root"}:${x}:${y}`;
}

export function getGridNodeDropId(nodeId: string): string {
  return `grid-node-drop:${nodeId}`;
}

/** One target for each place, so that the drag hears of a new one. */
export const getGridFavoriteDropId = (place: number): string => `grid-favorite:${place}`;

export const GRID_BREADCRUMB_DROP_PREFIX = "grid-breadcrumb:";

export function isGridBreadcrumbDropId(id: unknown): boolean {
  return typeof id === "string" && id.startsWith(GRID_BREADCRUMB_DROP_PREFIX);
}

export function getGridBreadcrumbDropId(nodeId: string | null): string {
  return `${GRID_BREADCRUMB_DROP_PREFIX}${nodeId ?? "root"}`;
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

/** Left of its edge lies the rail, and beyond it what is left of the window, where a held mouse still goes. */
const isOverRail = ({ x }: { x: number }): boolean => {
  const edge = railEdge();
  return edge !== undefined && x < edge;
};

/** What a pointer holds stops this far from the rail, which would cover it (Task 328). */
export const HELD_GAP = 9;

/** A card by pointer stands beside the rail while the pointer goes on over it. */
export const besideRail: Modifier = ({ activatorEvent, activeNodeRect, transform }) => {
  const edge = railEdge();
  if (edge === undefined || activeNodeRect === null || activatorEvent?.type === "keydown") return transform;
  return { ...transform, x: Math.max(transform.x, edge + HELD_GAP - activeNodeRect.left) };
};

function favoriteUnder({ x, y }: { x: number; y: number }, containers: Rects["droppableContainers"]) {
  const place = x < 0 ? null : railPlaceAt(y);
  const droppableContainer = place === null ? undefined : containers.find(({ id }) => id === getGridFavoriteDropId(place));
  return droppableContainer ? [{ id: droppableContainer.id, data: { droppableContainer, value: 0 } }] : [];
}

/**
 * What a drag on a Grid is over: by pointer on the rail a place among the Favorites or nothing, else a segment of the path that shows or a project
 * under it, else, and always by key, the cell under the card's first cell. What the drop does there, a project that
 * stands in that cell included, `dropAnswer` tells.
 */
export const gridCollisionDetection: CollisionDetection = (args) => {
  const { pointerCoordinates } = args;
  if (pointerCoordinates === null) return cellUnder(args).slice(0, 1);
  if (isOverRail(pointerCoordinates)) return favoriteUnder(pointerCoordinates, args.droppableContainers);

  const own = getGridNodeDropId(String(args.active?.data.current?.id));
  const pointerCandidates = pointerWithin(args).filter(
    ({ id, data }) =>
      typeof id === "string" &&
      // The card's own place is a cell like any other.
      ((id.startsWith("grid-node-drop:") && id !== own) ||
        (isGridBreadcrumbDropId(id) && isInSight(data?.droppableContainer?.node.current, pointerCoordinates))),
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
