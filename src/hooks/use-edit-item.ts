"use client";

import { useCallback, useMemo } from "react";
import type { ItemChanges } from "@/components/item-window/item-form";
import { useBitDetailActions } from "@/hooks/use-bit-detail-actions";
import { useNodeActions } from "@/hooks/use-node-actions";
import { useOpenItem } from "@/hooks/use-open-item";
import { getSessionController } from "@/lib/auth/session";
import { getDataStore } from "@/lib/db/datastore";
import { getConnectionMonitor } from "@/lib/db/connection";
import { WriteOfflineError, WriteOutcomeUnknownError } from "@/lib/db/write-errors";
import { markReported } from "@/lib/db/write-failure";
import { showMovedToast } from "@/lib/feedback/create-toast";
import { reportOfflineWrite } from "@/lib/feedback/offline-write";
import type { Language } from "@/lib/locale/language";
import { findCreateCell } from "@/lib/utils/create-placement";
import { extendsParent, mustAsk, type Agreement, type Due } from "@/lib/utils/deadline-question";
import { pullOf, type PullAnswer } from "@/lib/utils/pull-deadlines";
import { readInside } from "@/lib/utils/read-inside";
import { useLocaleStore } from "@/stores/locale-store";

// The one owner of an edit window's save (Task 305): one write for one press, never sent again, and the toast of
// a task that was moved. A refusal is the window's to tell. It holds no state, so an answer may outlive it.

export type EditRequest = {
  kind: "node" | "bit";
  id: string;
  /** Only what was changed; a `parentId` moves the task, into a cell of its new Grid as a new one gets. */
  changes: ItemChanges;
  /** The user agreed that the parent's deadline may move too, in the same call: this project's, up to this moment. */
  agreement?: Agreement | null;
  /** The answered pulling window: the date it was asked for, and the rows that go along. */
  pull?: PullAnswer | null;
  /** Whether its window is still open: once it is left, the item can have been changed anew somewhere else. */
  isOpen?: () => boolean;
};

export type EditOutcome =
  | { outcome: "saved" }
  /** The new project has no empty cell. Nothing was sent. */
  | { outcome: "full" }
  /** The new project is not in the account, or is a built-in one. Nothing was sent. */
  | { outcome: "no-target" }
  /** Read again, the parent's deadline would move further than was agreed to, or another project's. Nothing was sent. */
  | { outcome: "ask" }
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
    async ({ kind, id, changes, agreement = null, pull: answer = null, isOpen = () => true }: EditRequest): Promise<EditOutcome> => {
      const { parentId, ...fields } = changes;
      let isMoved = false;
      try {
        const { language } = useLocaleStore.getState();
        const own = { report: false, language };
        const store = await getDataStore();
        const read = () => (kind === "node" ? store.getNode(id) : store.getBit(id));
        let isMove = parentId !== undefined;
        let place = {};
        let extendParent = false;
        let due: Due | null = answer !== null && answer.rows.length > 0 ? answer.due : null;
        if (agreement !== null) {
          // Another device can have moved the item or its date: a project's deadline never goes further than its
          // question showed.
          const before = await read();
          const unread = await readAgain(language);
          if (unread !== null) return { outcome: "refused", error: unread };
          const item = await read();
          if (!item || item.deletedAt !== null || item.archivedAt !== null) return { outcome: "refused", error: new Error("The item is gone") };
          const isChangedSince = (Object.keys(fields) as (keyof typeof fields)[]).some((field) => (item as ItemChanges)[field] !== (before as ItemChanges | undefined)?.[field]);
          if (!isOpen() && isChangedSince) return { outcome: "refused", error: new Error("The item was changed after its window was left") };
          if (parentId === item.parentId) isMove = false;
          const target = isMove ? (parentId ?? null) : item.parentId;
          const project = target === null ? null : ((await store.getNode(target)) ?? null);
          const { deadline, deadlineAllDay } = item;
          const judged: Due =
            fields.deadline === undefined ? (due ?? { deadline, deadlineAllDay }) : { deadline: fields.deadline, deadlineAllDay: fields.deadlineAllDay ?? false };
          // Moved there by another device already, with its date left alone, it is late there without this save.
          const isHeld = isMove || fields.deadline !== undefined;
          if (isHeld && mustAsk(judged, project, agreement)) return { outcome: "ask" };
          extendParent = isHeld && extendsParent(judged, project, agreement);
          // With its date and its project: the server can still hold others, when an edit shown here is refused after all.
          if (extendParent) due = judged;
          if (extendParent && !isMove && storedParentOf(kind, id) !== item.parentId) place = { parentId: item.parentId, x: item.x, y: item.y };
        }
        if (isMove) {
          const project = parentId == null ? undefined : await store.getNode(parentId);
          if (parentId == null || project === undefined || project.systemRole !== null) return { outcome: "no-target" };
          const cell = findCreateCell(await store.getGridOccupancy(parentId), "bit");
          if (cell === null) return { outcome: "full" };
          place = { parentId, ...cell };
          isMoved = true;
        }
        // As the rows are now: what another tab changed meanwhile is left as it is.
        const pull = answer === null || answer.rows.length === 0 ? null : pullOf(answer.rows, await readInside(store, { kind, id }));
        const data = { ...(pull !== null || extendParent ? due : {}), ...fields };
        if (pull === null && !isMove && Object.keys(data).length === 0) return { outcome: "saved" };
        const along = pull === null ? {} : { pull };
        try {
          if (kind === "node") await updateNode(id, { ...data, ...place }, { ...own, parentDeadline: extendParent ? "extend" : "refuse", ...along });
          else await updateBit(id, { ...data, ...place }, { ...own, extendParent, ...along });
        } catch (error) {
          if (!(error instanceof WriteOutcomeUnknownError && error.kept === true)) throw error;
        }
      } catch (error) {
        return { outcome: "refused", error };
      }
      // It is saved, whatever comes of its toast.
      if (isMoved) await tellMoved(id).catch((error: unknown) => console.error("moved toast error:", error));
      return { outcome: "saved" };
    },
    [tellMoved, updateBit, updateNode],
  );

  return useMemo(() => ({ save, tellMoved }), [save, tellMoved]);
}

/** Reads the account again. `null`: it is known now. Otherwise why nothing can be sent. */
async function readAgain(language: Language): Promise<Error | null> {
  const { store: account } = getSessionController();
  const epoch = account.getEpoch();
  const read = await account.refetch();
  // Nobody of this account is left to tell.
  if (account.getEpoch() !== epoch) return markReported(new Error("The account was left before the answer"));
  if (read === "applied") return null;
  // The account's own screen tells it.
  if (read === "rejected") return markReported(new Error("The account was refused"));
  if (!getConnectionMonitor().isOffline()) return new Error("The account could not be read again");
  reportOfflineWrite(language);
  return new WriteOfflineError();
}

/** The project that the server holds the item in, without what this tab still waits for. */
function storedParentOf(kind: "node" | "bit", id: string): string | null | undefined {
  const { nodes, bits } = getSessionController().store.getBase();
  return (kind === "node" ? nodes : bits).get(id)?.parentId;
}
