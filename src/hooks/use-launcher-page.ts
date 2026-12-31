"use client";

import { usePathname } from "next/navigation";
import { useIsGridFull } from "@/hooks/use-grid-full";
import { isNodeAvailable, useRoutedNode } from "@/hooks/use-node";
import { nodeIdOf } from "@/lib/open-item";
import { createTargetFor } from "@/lib/utils/create-target";
import { launcherTargets, type LauncherTargets } from "@/lib/utils/launcher-results";

const OUTSIDE = createTargetFor(null, { status: "missing", node: null });

/** The page under the launcher: where its new items go, and whether its Grid can be opened. `null` until it is read. */
export function useLauncherPage(): { targets: LauncherTargets; isAvailable: boolean } | null {
  const nodeId = nodeIdOf(usePathname()) ?? null;
  const routed = useRoutedNode(nodeId ?? "");
  const isAvailable = nodeId === null || (routed.status === "found" && isNodeAvailable(routed.node));
  // A Node that is not in the account has no Grid to read; its rows are dimmed whatever Home holds, so that is not waited for.
  const target = nodeId !== null && routed.status === "missing" ? OUTSIDE : createTargetFor(nodeId, routed);
  const isFull = useIsGridFull(target?.parentId);
  if (target === null || (isAvailable && isFull === null)) return null;
  return { targets: launcherTargets({ target, isAvailable, isFull: isFull === true }), isAvailable };
}
