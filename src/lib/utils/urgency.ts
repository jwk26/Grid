import { differenceInCalendarDays } from "date-fns";
import { URGENCY_NEAR_DAYS, URGENCY_SOON_DAYS } from "@/lib/constants";
import type { UrgencyLevel } from "@/types";
import { normalizeDeadlineForComparison } from "./deadline";

// `now` is an argument in all of these: the React Compiler keeps a result whose arguments are the same,
// so a `Date.now()` in here would outlive a redraw. The screens get it from `useNow()`.

/**
 * How urgent a deadline is (SCHEMA Key Queries, Deadline urgency), in local calendar days. Who has none
 * whatever the deadline, a complete Bit or a Node with everything done, is for the caller to know.
 */
export function getUrgencyLevel(deadline: number | null, allDay: boolean, now: number): UrgencyLevel {
  if (deadline === null) return null;
  if (isPastDeadline(deadline, allDay, now)) return "overdue";
  const days = differenceInCalendarDays(deadline, now);
  if (days <= URGENCY_SOON_DAYS) return "soon";
  return days <= URGENCY_NEAR_DAYS ? "near" : null;
}

const BY_URGENCY: readonly UrgencyLevel[] = ["overdue", "soon", "near"];

export function mostUrgent(levels: readonly UrgencyLevel[]): UrgencyLevel {
  return BY_URGENCY.find((level) => levels.includes(level)) ?? null;
}

/**
 * Whether the deadline has passed. An all-day deadline is stored at 00:00 and passes at the end of
 * its day (`normalizeDeadlineForComparison`), so it is not past due during its due day (mi-6).
 */
export function isPastDeadline(deadline: number | null, allDay: boolean, now: number): boolean {
  return deadline !== null && normalizeDeadlineForComparison(deadline, allDay) < now;
}
