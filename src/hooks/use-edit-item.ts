"use client";

import { useCallback, useMemo } from "react";
import type { ItemChanges } from "@/components/item-window/item-form";
import { useBitDetailActions } from "@/hooks/use-bit-detail-actions";
import { useNodeActions } from "@/hooks/use-node-actions";
import { useOpenItem } from "@/hooks/use-open-item";
import { getDataStore } from "@/lib/db/datastore";
import { WriteOutcomeUnknownError } from "@/lib/db/write-errors";
import { showMovedToast } from "@/lib/feedback/create-toast";
import { findCreateCell } from "@/lib/utils/create-placement";
import { useLocaleStore } from "@/stores/locale-store";

// The one owner of an edit window's save (Task 305): one write for one press, never sent again, and the toast of
// a task that was moved. A refusal is the window's to tell. It holds no state, so an answer may outlive it.

export type EditRequest = {
  kind: "node" | "bit";
  id: string;
  /** Only what was changed; a `parentId` moves the task, into a cell of its new Grid as a new one gets. */
  changes: ItemChanges;
  /** The user agreed that the parent gets this deadline too, in the same call. */
  extendParent?: boolean;
};

export type EditOutcome =
  | { outcome: "saved" }
  /** The new project has no empty cell. Nothing was sent. */
  | { outcome: "full"; place?: undefined }
  /** The new project is not in the account, or is a built-in one. Nothing was sent. */
  | { outcome: "no-target" }
  | { outcome: "refused"; error: unknown };

export function useEditItem() {
  const openItem = useOpenItem();
  const { updateNode } = useNodeActions();
  const { updateBit } = useBitDetailActions();

  /** Says where a moved task is, as it is now: another device can have moved it on, or sent it to Trash. */
  const tellMoved = useCallback(
    async (id: string) => {
      const store = await getDataStore();
      const bit = await store.getBit(id);
      const project = bit && (await store.getNode(bit.parentId));
      if (!bit || !project || [bit, project].some(({ deletedAt, archivedAt }) => deletedAt !== null || archivedAt !== null)) return;
      const { title, parentId } = bit;
      showMovedToast({ title, parentId, place: project.title }, () => openItem({ kind: "bit", id, parentId }));
    },
    [openItem],
  );

  const save = useCallback(
    async ({ kind, id, changes, extendParent = false }: EditRequest): Promise<EditOutcome> => {
      const { parentId, ...fields } = changes;
      try {
        const { language } = useLocaleStore.getState();
        const own = { report: false, language };
        let place = {};
        if (parentId !== undefined) {
          const store = await getDataStore();
          const project = parentId === null ? undefined : await store.getNode(parentId);
          if (project === undefined || project.systemRole !== null) return { outcome: "no-target" };
          const cell = findCreateCell(await store.getGridOccupancy(parentId), "bit");
          if (cell === null) return { outcome: "full" };
          place = { parentId, ...cell };
        }
        try {
          if (kind === "node") await updateNode(id, fields, { ...own, parentDeadline: extendParent ? "extend" : "refuse" });
          else await updateBit(id, { ...fields, ...place }, { ...own, extendParent });
        } catch (error) {
          if (!(error instanceof WriteOutcomeUnknownError && error.kept === true)) throw error;
        }
      } catch (error) {
        return { outcome: "refused", error };
      }
      // It is saved, whatever comes of its toast.
      if (parentId !== undefined) await tellMoved(id).catch((error: unknown) => console.error("moved toast error:", error));
      return { outcome: "saved" };
    },
    [tellMoved, updateBit, updateNode],
  );

  return useMemo(() => ({ save, tellMoved }), [save, tellMoved]);
}
