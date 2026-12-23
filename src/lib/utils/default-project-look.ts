import { COLOR_PALETTE } from "@/lib/constants/color-palette";
import { hexToHsl } from "@/lib/utils/color";
import type { Node } from "@/types";

type Created = Pick<Node, "id" | "color" | "createdAt" | "systemRole">;

const PALETTE = COLOR_PALETTE.map(hexToHsl);

/**
 * The colour of a project made without a dialog (SPEC Quick add, Default look): the palette colour after
 * the one of the account's most recently created ordinary Node, wherever that Node is now; the first
 * colour when there is none or its colour is not in the palette.
 */
export function nextProjectColor(nodes: readonly Created[]): string {
  let latest: Created | null = null;
  for (const node of nodes) {
    if (node.systemRole !== null) continue;
    if (latest === null || node.createdAt > latest.createdAt || (node.createdAt === latest.createdAt && node.id > latest.id)) {
      latest = node;
    }
  }
  const at = latest === null ? -1 : PALETTE.indexOf(latest.color);
  return PALETTE[(at + 1) % PALETTE.length];
}
