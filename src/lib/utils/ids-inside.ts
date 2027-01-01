import { buildLiveChildren } from "@/lib/utils/completion";
import type { Bit, Node } from "@/types";

/**
 * The live Nodes and Bits inside a Node at every depth, the ones a Move to Trash takes with it
 * (SPEC §Move to Trash and Undo). Chunks, and items already in Trash or Archive, are left out. Each stands once,
 * also while two moves that are not settled show two projects each inside the other.
 */
export function idsInside(nodeId: string, nodes: readonly Node[], bits: readonly Bit[]): string[] {
  const children = buildLiveChildren(nodes, bits);
  const seen = new Set([nodeId]);
  const inside = (id: string): string[] => [
    ...(children.bits.get(id) ?? []).map((bit) => bit.id),
    ...(children.nodes.get(id) ?? []).flatMap((child) => {
      if (seen.has(child.id)) return [];
      seen.add(child.id);
      return [child.id, ...inside(child.id)];
    }),
  ];
  return inside(nodeId);
}
