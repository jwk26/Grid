"use client";

import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { isNodeAvailable, useRoutedNode } from "@/hooks/use-node";
import { liveRead } from "@/lib/db/datastore";
import { nodeIdOf } from "@/lib/open-item";
import { findCreateCell } from "@/lib/utils/create-placement";
import { createTargetFor, type CreateTarget } from "@/lib/utils/create-target";
import { launcherTargets, type LauncherTargets } from "@/lib/utils/launcher-results";

const OUTSIDE = createTargetFor(null, { status: "missing", node: null });

/** Whether the Grid a new item would go to has no empty cell, Home (`null`) included. */
function useIsGridFull(target: CreateTarget | null): boolean | null {
  const parentId = target?.parentId;
  const [state, setState] = useState<{ parentId: string | null; isFull: boolean } | null>(null);
  useEffect(() => {
    if (parentId === undefined) return;
    const subscription = liveRead((store) => store.getGridOccupancy(parentId)).subscribe({
      next: (occupied) => setState({ parentId, isFull: findCreateCell(occupied, "node") === null }),
      error: (error) => console.error("grid occupancy error:", error),
    });
    return () => subscription.unsubscribe();
  }, [parentId]);
  return state !== null && state.parentId === parentId ? state.isFull : null;
}

/** The page under the launcher: where its new items go, and whether its Grid can be opened. `null` until it is read. */
export function useLauncherPage(): { targets: LauncherTargets; isAvailable: boolean } | null {
  const nodeId = nodeIdOf(usePathname()) ?? null;
  const routed = useRoutedNode(nodeId ?? "");
  const isAvailable = nodeId === null || (routed.status === "found" && isNodeAvailable(routed.node));
  // A Node that is not in the account has no Grid to read; its rows are dimmed whatever Home holds.
  const target = nodeId !== null && routed.status === "missing" ? OUTSIDE : createTargetFor(nodeId, routed);
  const isFull = useIsGridFull(target);
  if (target === null || isFull === null) return null;
  return { targets: launcherTargets({ target, isAvailable, isFull }), isAvailable };
}
