import type { Bit, Node } from "@/types";

export type NodeCompletion = "complete" | "incomplete" | "empty";

export type LiveChildren = {
  nodes: Map<string, Node[]>;
  bits: Map<string, Bit[]>;
};

const isLive = (item: { deletedAt: number | null; archivedAt: number | null }) =>
  item.deletedAt === null && item.archivedAt === null;

/** Index of live direct children per parent Node id, built once. */
export function buildLiveChildren(
  nodes: readonly Node[],
  bits: readonly Bit[],
): LiveChildren {
  const childNodes = new Map<string, Node[]>();
  const childBits = new Map<string, Bit[]>();
  for (const node of nodes) {
    if (!isLive(node) || node.parentId === null) continue;
    const list = childNodes.get(node.parentId);
    if (list) list.push(node);
    else childNodes.set(node.parentId, [node]);
  }
  for (const bit of bits) {
    if (!isLive(bit)) continue;
    const list = childBits.get(bit.parentId);
    if (list) list.push(bit);
    else childBits.set(bit.parentId, [bit]);
  }
  return { nodes: childNodes, bits: childBits };
}

/** What a Node's own Grid holds: how many of its counted items are complete, of how many. */
export type NodeCount = {
  done: number;
  counted: number;
  /** At least one counted item and every one complete. On Home too, where a Node is still never complete. */
  allDone: boolean;
};

const completionOf = (node: Node, { counted, allDone }: NodeCount): NodeCompletion => {
  if (counted === 0) return "empty";
  return node.level !== 0 && allDone ? "complete" : "incomplete";
};

export function computeNodeCounts(
  nodes: readonly Node[],
  children: LiveChildren,
): Map<string, NodeCount> {
  const result = new Map<string, NodeCount>();

  const resolve = (node: Node): NodeCount => {
    const known = result.get(node.id);
    if (known !== undefined) return known;

    // Two moves that are not settled can show two projects each inside the other: met again on its own
    // way down, a Node counts as empty.
    result.set(node.id, { done: 0, counted: 0, allDone: false });

    let counted = 0;
    let done = 0;
    for (const bit of children.bits.get(node.id) ?? []) {
      counted += 1;
      if (bit.status === "complete") done += 1;
    }
    for (const child of children.nodes.get(node.id) ?? []) {
      const value = completionOf(child, resolve(child));
      if (value === "empty") continue;
      counted += 1;
      if (value === "complete") done += 1;
    }

    const value: NodeCount = { done, counted, allDone: counted > 0 && done === counted };
    result.set(node.id, value);
    return value;
  };

  for (const node of nodes) {
    if (isLive(node)) resolve(node);
  }
  return result;
}

export function computeNodeCompletions(
  nodes: readonly Node[],
  children: LiveChildren,
): Map<string, NodeCompletion> {
  const counts = computeNodeCounts(nodes, children);
  const result = new Map<string, NodeCompletion>();
  for (const node of nodes) {
    const count = counts.get(node.id);
    if (count !== undefined) result.set(node.id, completionOf(node, count));
  }
  return result;
}

/** The progress of every live Node (SCHEMA.md Node completion check). */
export function getNodeCounts(nodes: readonly Node[], bits: readonly Bit[]): Map<string, NodeCount> {
  return computeNodeCounts(nodes, buildLiveChildren(nodes, bits));
}

/** One completion value per live Node (SCHEMA.md Node completion check). */
export function getNodeCompletions(
  nodes: readonly Node[],
  bits: readonly Bit[],
): Map<string, NodeCompletion> {
  return computeNodeCompletions(nodes, buildLiveChildren(nodes, bits));
}
