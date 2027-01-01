"use client";

import { useRouter } from "next/navigation";
import { useCallback } from "react";
import { useArchiveActions } from "@/hooks/use-archive";
import { useMoveToTrash } from "@/hooks/use-move-to-trash";
import { getConnectionMonitor } from "@/lib/db/connection";
import { enterGrid } from "@/lib/grid-stop";
import { gridOnScreen } from "@/lib/open-item";
import { favoriteHref } from "@/lib/utils/favorites";
import { leavePage } from "@/stores/leaving-page-store";
import type { Node } from "@/types";

/** On their way, so a second press sends nothing. */
const sending = new Set<string>();

/**
 * Archive and Move to Trash of a project from beside its page (SPEC §Favorites, A Favorite's own menu). `isOnScreen`:
 * its page is in view, or one under it, which then gives way to the level above the project at the press. A layer that
 * the caller has open closes first, since the Grid that comes takes no focus under one.
 */
export function useSendProject(): (action: "archive" | "trash", project: Pick<Node, "id" | "parentId">, isOnScreen: boolean) => void {
  const router = useRouter();
  const { archive } = useArchiveActions();
  const moveToTrash = useMoveToTrash();

  return useCallback(
    (action, { id, parentId }, isOnScreen) => {
      if (sending.has(id)) return;
      sending.add(id);
      // Offline nothing is sent, which the write itself says, and the page stays.
      if (isOnScreen && !getConnectionMonitor().isOffline()) {
        const from = gridOnScreen() ?? null;
        // A Grid takes the focus only when nothing has it, and the rail stays from one Grid to the next.
        if (document.activeElement instanceof HTMLElement) document.activeElement.blur();
        enterGrid(from, parentId);
        leavePage(from);
        router.replace(parentId === null ? "/" : favoriteHref(parentId));
      }
      const sent = action === "trash" ? moveToTrash({ id, type: "node" }) : archive("node", id);
      void sent.finally(() => sending.delete(id));
    },
    [archive, moveToTrash, router],
  );
}
