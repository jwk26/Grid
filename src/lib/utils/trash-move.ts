import { RESTORE_WINDOW_MS } from "@/lib/constants";
import type { Bit, Node } from "@/types";

/**
 * True while something of a Node's move to Trash is still there and its Undo would bring it back (SCHEMA
 * Hook 5, "The Undo of a move"): the Node itself, or something inside it under Nodes that are not in Trash,
 * with the time of that move or of the 5 seconds before it. What went to Trash again later does not count.
 */
export function hasLeftOfMove(nodeId: string, movedAt: number, nodes: Iterable<Node>, bits: Iterable<Bit>): boolean {
  const ofMove = (deletedAt: number | null) =>
    deletedAt !== null && deletedAt <= movedAt && deletedAt >= movedAt - RESTORE_WINDOW_MS;
  const nodeById = new Map([...nodes].map((node) => [node.id, node]));
  const isReached = (parentId: string | null): boolean => {
    // It stops at a repeat: two moves that are not settled can show two projects each inside the other.
    const seen = new Set<string>();
    for (let id = parentId; id !== null && !seen.has(id); ) {
      seen.add(id);
      const node = nodeById.get(id);
      if (!node || node.deletedAt !== null) return false;
      if (id === nodeId) return true;
      id = node.parentId;
    }
    return false;
  };

  if (ofMove(nodeById.get(nodeId)?.deletedAt ?? null)) return true;
  return [...nodeById.values(), ...bits].some((item) => ofMove(item.deletedAt) && isReached(item.parentId));
}
