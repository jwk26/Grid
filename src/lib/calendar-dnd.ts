import { getScrollableAncestors, pointerWithin, type CollisionDetection } from "@dnd-kit/core";

export const CALENDAR_UNSCHEDULE_DROP_ID = "calendar-unschedule";

export type CalendarDropData =
  | {
      kind: "calendar-date";
      timestamp: number;
      dateKey: string;
    }
  | {
      kind: "calendar-unschedule";
    };

export function getCalendarDateDropId(dateKey: string) {
  return `calendar-date:${dateKey}`;
}

/** What lies on a day is dragged as `placed:<id>`, what lies in a pool by its id alone. */
export const isDraggedFromDay = (dragId: string | number): boolean => String(dragId).startsWith("placed:");

export function isCalendarDropData(value: unknown): value is CalendarDropData {
  if (typeof value !== "object" || value === null || !("kind" in value)) {
    return false;
  }

  return (
    (value.kind === "calendar-date" &&
      "timestamp" in value &&
      typeof value.timestamp === "number" &&
      "dateKey" in value &&
      typeof value.dateKey === "string") ||
    value.kind === "calendar-unschedule"
  );
}

type Point = { x: number; y: number };

/** Whether this place of a target shows: a day scrolled away lies on under the pool or the sidebar. */
function isInSight(target: HTMLElement | null | undefined, { x, y }: Point): boolean {
  return getScrollableAncestors(target ?? null)
    .filter((scroller) => scroller !== document.scrollingElement)
    .every((scroller) => {
      const { left, right, top, bottom } = scroller.getBoundingClientRect();
      return x >= left && x <= right && y >= top && y <= bottom;
    });
}

/**
 * A drop lands on the day or the pool that shows under the pointer, and nowhere beside them all: measured from
 * the card, one on a narrow day was taken for the pool next to it and lost its date. No key moves a card here,
 * so one lifted and put down by key lands nowhere.
 */
export const calendarCollisionDetection: CollisionDetection = (args) => {
  const { pointerCoordinates } = args;
  if (!pointerCoordinates) return [];
  return pointerWithin(args).filter(({ data }) => isInSight(data?.droppableContainer.node.current, pointerCoordinates));
};
