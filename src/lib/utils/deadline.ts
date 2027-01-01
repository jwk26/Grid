import { endOfDay, startOfDay } from "date-fns";

export function normalizeDeadlineForComparison(
  deadline: number,
  allDay: boolean,
): number {
  if (!allDay) {
    return deadline;
  }

  return endOfDay(new Date(deadline)).getTime();
}

/**
 * Compares two deadlines accounting for all-day normalization.
 * All-day deadlines are stored at 00:00:00.000 but treated as 23:59:59.999
 * for comparison purposes (they represent "end of day").
 *
 * Returns true if childDeadline is after parentDeadline (conflict).
 */
export function isDeadlineAfter(
  childDeadline: number,
  childAllDay: boolean,
  parentDeadline: number,
  parentAllDay: boolean,
): boolean {
  return normalizeDeadlineForComparison(childDeadline, childAllDay) >
    normalizeDeadlineForComparison(parentDeadline, parentAllDay);
}

/** An item's date on another day: with the time it has, by the clock, or the day itself, all day, when it has none. */
export function onDay(day: number, { deadline, deadlineAllDay }: { deadline: number | null; deadlineAllDay: boolean }): { deadline: number; deadlineAllDay: boolean } {
  if (deadline === null || deadlineAllDay) return { deadline: startOfDay(day).getTime(), deadlineAllDay: true };
  const time = new Date(deadline);
  return { deadline: new Date(day).setHours(time.getHours(), time.getMinutes(), time.getSeconds(), time.getMilliseconds()), deadlineAllDay: false };
}
