import { buildLiveChildren } from "@/lib/utils/completion";
import type { Bit, Node } from "@/types";

/**
 * How many live Nodes and Bits lie inside a Node at every depth, the ones a Move to Trash takes with
 * it (SPEC §Move to Trash and Undo). Chunks, and items already in Trash or Archive, are not counted.
 */
export function countItemsInside(nodeId: string, nodes: readonly Node[], bits: readonly Bit[]): number {
  const children = buildLiveChildren(nodes, bits);
  const count = (id: string): number =>
    (children.bits.get(id)?.length ?? 0) +
    (children.nodes.get(id) ?? []).reduce((sum, child) => sum + 1 + count(child.id), 0);
  return count(nodeId);
}
