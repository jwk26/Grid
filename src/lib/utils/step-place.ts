import type { ChunkPlace } from "@/lib/db/schema";
import { normalizeDeadlineForComparison } from "@/lib/utils/deadline";
import type { Chunk } from "@/types";

type Step = Pick<Chunk, "id" | "time" | "timeAllDay">;

/** A day without a time counts as its end. */
const momentOf = ({ time, timeAllDay }: Step): number | null => (time === null ? null : normalizeDeadlineForComparison(time, timeAllDay));

/**
 * The step that one with a date belongs right after by time, or first with `null` (SPEC Bit Detail Popup, "A step's
 * place"): after the last one that is not later, else right before the first. `steps`: in their order, the step with
 * its new date among them. `waiting`: steps whose own date still waits; they count as undated. No neighbour at all:
 * it stands right already, has no date or is not there, and no row moves.
 */
export function neighbourByDate(steps: readonly Step[], id: string, waiting: ReadonlySet<string>): ChunkPlace | null {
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
  return { after: to === 0 ? null : others[to - 1].id };
}

/**
 * The order of a task's steps once those that were given a date stand in their place by time (SPEC Bit Detail Popup,
 * "A step's place"): right after the last one that is not later, else right before the first. `dated`: in the order
 * they were chosen; one that is not placed yet does not count for those before it. `null`: nothing moves.
 */
export function stepOrder(steps: readonly Step[], dated: readonly string[]): string[] | null {
  const waiting = new Set(dated);
  const rows = new Map(steps.map((step) => [step.id, step]));
  let order = steps.map(({ id }) => id);
  for (const id of dated) {
    waiting.delete(id);
    const place = neighbourByDate(order.map((one) => rows.get(one)!), id, waiting);
    order = (place && orderAfter(order.map((one) => ({ id: one })), id, place.after)) ?? order;
  }
  return order.every((id, index) => id === steps[index].id) ? null : order;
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
