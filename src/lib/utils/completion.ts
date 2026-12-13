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

export function computeNodeCompletions(
  nodes: readonly Node[],
  children: LiveChildren,
): Map<string, NodeCompletion> {
  const result = new Map<string, NodeCompletion>();

  const resolve = (node: Node): NodeCompletion => {
    const known = result.get(node.id);
    if (known !== undefined) return known;

    let counted = 0;
    let allComplete = true;
    for (const bit of children.bits.get(node.id) ?? []) {
      counted += 1;
      if (bit.status !== "complete") allComplete = false;
    }
    for (const child of children.nodes.get(node.id) ?? []) {
      const value = resolve(child);
      if (value === "empty") continue;
      counted += 1;
      if (value !== "complete") allComplete = false;
    }

    const value: NodeCompletion =
      counted === 0
        ? "empty"
        : node.level !== 0 && allComplete
          ? "complete"
          : "incomplete";
    result.set(node.id, value);
    return value;
  };

  for (const node of nodes) {
    if (isLive(node)) resolve(node);
  }
  return result;
}

/** One completion value per live Node (SCHEMA.md Node completion check). */
export function getNodeCompletions(
  nodes: readonly Node[],
  bits: readonly Bit[],
): Map<string, NodeCompletion> {
  return computeNodeCompletions(nodes, buildLiveChildren(nodes, bits));
}
