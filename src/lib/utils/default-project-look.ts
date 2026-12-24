import { PROJECT_COLORS } from "@/lib/constants/color-palette";
import { projectColorNumber } from "@/lib/utils/project-color";
import type { Node } from "@/types";

type Created = Pick<Node, "id" | "color" | "createdAt" | "systemRole">;

/**
 * The colour of a project made without a dialog (SPEC Quick add, Default look): the one of the eight after
 * the nearest to the account's most recently created ordinary Node, wherever that Node is now; the first
 * when there is none.
 */
export function nextProjectColor(nodes: readonly Created[]): string {
  let latest: Created | null = null;
  for (const node of nodes) {
    if (node.systemRole !== null) continue;
    if (latest === null || node.createdAt > latest.createdAt || (node.createdAt === latest.createdAt && node.id > latest.id)) {
      latest = node;
    }
  }
  // The number counts from 1, so it is the index of the next.
  const next = latest === null ? 0 : projectColorNumber(latest.color);
  return PROJECT_COLORS[next % PROJECT_COLORS.length];
}
