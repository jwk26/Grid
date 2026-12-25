import { AGING_FRESH_DAYS, AGING_STAGNANT_DAYS } from "@/lib/constants";
import type { AgingState, Bit, Node } from "@/types";
import { buildLiveChildren, computeNodeCompletions } from "@/lib/utils/completion";
import { normalizeDeadlineForComparison } from "@/lib/utils/deadline";

const DAY_IN_MS = 86_400_000;

export function getAgingState(age: number, now: number): AgingState {
  const days = Math.floor((now - age) / DAY_IN_MS);

  if (days <= AGING_FRESH_DAYS) {
    return "fresh";
  }

  if (days <= AGING_STAGNANT_DAYS) {
    return "stagnant";
  }

  return "neglected";
}

export type AgingInput =
  | { kind: "none" }
  | { kind: "age"; age: number; waitUntil: number | null };

const NONE: AgingInput = { kind: "none" };

/** Time-free aging inputs for every live Node and live Bit (SCHEMA.md Aging state). */
export function getAgingInputs(
  nodes: readonly Node[],
  bits: readonly Bit[],
): Map<string, AgingInput> {
  const children = buildLiveChildren(nodes, bits);
  const completions = computeNodeCompletions(nodes, children);
  const nodeById = new Map(nodes.map((n) => [n.id, n]));
  const result = new Map<string, AgingInput>();

  const subtreeMax = new Map<string, number>();
  const maxMtime = (node: Node): number => {
    const known = subtreeMax.get(node.id);
    if (known !== undefined) return known;
    let max = node.mtime;
    for (const bit of children.bits.get(node.id) ?? []) {
      if (bit.mtime > max) max = bit.mtime;
    }
    for (const child of children.nodes.get(node.id) ?? []) {
      const m = maxMtime(child);
      if (m > max) max = m;
    }
    subtreeMax.set(node.id, max);
    return max;
  };

  for (const node of nodes) {
    if (node.deletedAt !== null || node.archivedAt !== null) continue;
    if (node.parentId !== null) {
      const parent = nodeById.get(node.parentId);
      if (parent && (parent.deletedAt !== null || parent.archivedAt !== null)) continue;
    }

    if (
      node.systemRole !== null ||
      node.deadline !== null ||
      completions.get(node.id) === "complete"
    ) {
      result.set(node.id, NONE);
      continue;
    }

    let openCount = 0;
    let allOpenHaveDeadline = true;
    let waitUntil = Infinity;
    const addOpen = (deadline: number | null, allDay: boolean) => {
      openCount += 1;
      if (deadline === null) {
        allOpenHaveDeadline = false;
        return;
      }
      waitUntil = Math.min(waitUntil, normalizeDeadlineForComparison(deadline, allDay));
    };
    for (const bit of children.bits.get(node.id) ?? []) {
      if (bit.status !== "complete") addOpen(bit.deadline, bit.deadlineAllDay);
    }
    for (const child of children.nodes.get(node.id) ?? []) {
      if (completions.get(child.id) === "incomplete") {
        addOpen(child.deadline, child.deadlineAllDay);
      }
    }

    result.set(node.id, {
      kind: "age",
      age: maxMtime(node),
      waitUntil: openCount > 0 && allOpenHaveDeadline ? waitUntil : null,
    });
  }

  for (const bit of bits) {
    if (bit.deletedAt !== null || bit.archivedAt !== null) continue;
    // Same rule as for a Node: a known parent that is not live hides the item;
    // the reads already leave out a trashed subtree (Trash and Archive cascade).
    const parent = nodeById.get(bit.parentId);
    if (parent && (parent.deletedAt !== null || parent.archivedAt !== null)) continue;
    result.set(
      bit.id,
      bit.deadline !== null || bit.status === "complete"
        ? NONE
        : { kind: "age", age: bit.mtime, waitUntil: null },
    );
  }

  return result;
}

/**
 * The moments at which the cards of these items change by themselves (`useNow`): their own deadlines, and
 * for a Node kept fresh by waiting the first deadline inside it.
 */
export function getCardMoments(
  items: readonly (Node | Bit)[],
  inputs: ReadonlyMap<string, AgingInput>,
): number[] {
  const moments: number[] = [];
  for (const item of items) {
    if (item.deadline !== null) moments.push(normalizeDeadlineForComparison(item.deadline, item.deadlineAllDay));
    const input = inputs.get(item.id);
    if (input?.kind === "age" && input.waitUntil !== null) moments.push(input.waitUntil);
  }
  return moments;
}

/** Resolved at render (SPEC Architecture Decision 6), with the time of `useNow()`. */
export function resolveAgingState(
  input: AgingInput | undefined,
  now: number,
): AgingState {
  if (input === undefined || input.kind === "none") return "fresh";
  if (input.waitUntil !== null && now <= input.waitUntil) return "fresh";
  return getAgingState(input.age, now);
}

export function getAgingFilter(state: AgingState): string {
  switch (state) {
    case "fresh":
      return "saturate(1)";
    case "stagnant":
      return "saturate(0.5) brightness(0.9)";
    case "neglected":
      return "saturate(0.2) brightness(0.75)";
  }
}
