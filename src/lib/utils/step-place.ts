import { normalizeDeadlineForComparison } from "@/lib/utils/deadline";
import type { Chunk } from "@/types";

type Step = Pick<Chunk, "id" | "time" | "timeAllDay">;

/** A day without a time counts as its end. */
const momentOf = ({ time, timeAllDay }: Step): number | null => (time === null ? null : normalizeDeadlineForComparison(time, timeAllDay));

/** The list with one step in its place by time, or `null` when it stands right already. */
function placeOne(steps: readonly Step[], id: string, waiting: ReadonlySet<string>): Step[] | null {
  const from = steps.findIndex((step) => step.id === id);
  const at = from === -1 ? null : momentOf(steps[from]);
  if (at === null) return null;
  const others = steps.filter((step) => step.id !== id);
  const dated = others.flatMap((step, index) => {
    const moment = waiting.has(step.id) ? null : momentOf(step);
    return moment === null ? [] : [{ index, moment }];
  });
  const above = dated.findLast(({ index }) => index < from);
  const below = dated.find(({ index }) => index >= from);
  if ((above === undefined || above.moment <= at) && (below === undefined || below.moment >= at)) return null;
  const last = dated.findLast(({ moment }) => moment <= at);
  const to = last === undefined ? dated[0].index : last.index + 1;
  return others.toSpliced(to, 0, steps[from]);
}

/**
 * The order of a task's steps once those that were given a date stand in their place by time (SPEC Bit Detail Popup,
 * "A step's place"): right after the last one that is not later, else right before the first. `dated`: in the order
 * they were chosen; one that is not placed yet does not count for those before it. `null`: nothing moves.
 */
export function stepOrder(steps: readonly Step[], dated: readonly string[]): string[] | null {
  const waiting = new Set(dated);
  let order: Step[] | null = null;
  for (const id of dated) {
    waiting.delete(id);
    order = placeOne(order ?? steps, id, waiting) ?? order;
  }
  return order === null || order.every(({ id }, index) => id === steps[index].id) ? null : order.map(({ id }) => id);
}

/**
 * The order of a task's steps with one of them right after the step `after`, or first with `null` (SCHEMA Hook 3, "A
 * step's place with its date"): what `update_chunk()` writes for `p_place`. `null` when one of the two is not among
 * them, and then no order changes.
 */
export function orderAfter(steps: readonly Pick<Chunk, "id">[], id: string, after: string | null): string[] | null {
  const others = steps.filter((step) => step.id !== id).map((step) => step.id);
  const to = after === null ? 0 : others.indexOf(after) + 1;
  if (others.length === steps.length || (after !== null && to === 0)) return null;
  return others.toSpliced(to, 0, id);
}
