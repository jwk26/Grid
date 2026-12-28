import { pointerWithin, type CollisionDetection } from "@dnd-kit/core";
import { isInSight } from "@/lib/dnd-sight";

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
