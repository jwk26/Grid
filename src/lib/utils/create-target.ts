import type { Node } from "@/types";

/** The deepest level a parent of a dialog create can have (a level-3 Grid holds Bits only). */
const MAX_PARENT_LEVEL = 2;

type ParentCandidate = Pick<
  Node,
  "id" | "parentId" | "level" | "systemRole" | "deletedAt" | "archivedAt"
>;

/**
 * The Nodes a create dialog may offer as a parent (SPEC Quick Capture, Parent selector; R23): live
 * ordinary Nodes of levels 0–2. A system Node, a trashed or archived Node, and every Node below
 * one of them or below a Node absent from the list are left out. The input order does not matter.
 */
export function selectableParentIds(nodes: readonly ParentCandidate[]): Set<string> {
  const byId = new Map(nodes.map((node) => [node.id, node]));
  const verdicts = new Map<string, boolean>();

  function passes(id: string, seen: Set<string>): boolean {
    const known = verdicts.get(id);
    if (known !== undefined) return known;
    const node = byId.get(id);
    // A cycle never happens in stored data; it reads as not passing rather than looping.
    if (node === undefined || seen.has(id)) return false;
    seen.add(id);
    const verdict =
      node.systemRole === null &&
      node.deletedAt === null &&
      node.archivedAt === null &&
      node.level <= MAX_PARENT_LEVEL &&
      (node.parentId === null || passes(node.parentId, seen));
    verdicts.set(id, verdict);
    return verdict;
  }

  const ids = new Set<string>();
  for (const node of nodes) {
    if (passes(node.id, new Set())) ids.add(node.id);
  }
  return ids;
}

/** Whether one Node may be a create dialog's parent (`selectableParentIds` for one id). */
export function isSelectableParent(
  nodes: readonly ParentCandidate[],
  id: string | null | undefined,
): boolean {
  if (!id) return false;
  return selectableParentIds(nodes).has(id);
}

export type CreateTarget = {
  /** The Node whose Grid receives a new Node, or `null` for Home. */
  parentId: string | null;
  parentNode: Node | null;
  /** The level a new Node gets. */
  level: number;
  /** A new Bit needs a parent chosen in the dialog (no Bit is created at L0). */
  requireParent: boolean;
};

const OUTSIDE_A_GRID: CreateTarget = {
  parentId: null,
  parentNode: null,
  level: 0,
  requireParent: true,
};

/**
 * Where a create from the Grid shell goes (SPEC Quick Capture, Outside a Grid; R23). L0 and a
 * system Node's page (the Inbox, the Archive) are outside a Grid: a Node goes to Home and a Bit
 * needs a chosen parent; a system Node is never a dialog parent. An ordinary Node's Grid receives
 * both. `null` while the routed Node is not known (pending or missing): nothing is created.
 */
export function createTargetFor(
  routedId: string | null,
  routed: { status: "pending" | "missing" | "found"; node: Node | null },
): CreateTarget | null {
  if (routedId === null) return OUTSIDE_A_GRID;
  if (routed.status !== "found" || routed.node === null) return null;
  if (routed.node.systemRole !== null) return OUTSIDE_A_GRID;
  return {
    parentId: routed.node.id,
    parentNode: routed.node,
    level: routed.node.level + 1,
    requireParent: false,
  };
}
