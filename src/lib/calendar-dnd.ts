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
