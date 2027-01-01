"use client";

import { pickCopy } from "@/lib/copy/resource";
import { TOAST_PART_COPY, trashToastRows, TRASH_TOAST_COPY } from "@/lib/copy/feedback";
import { getDataStore, type DataStore } from "@/lib/db/datastore";
import { WriteOfflineError, WriteOutcomeUnknownError, WriteRejectedError } from "@/lib/db/write-errors";
import { dropReportedFailure, isReportedFailure } from "@/lib/db/write-failure";
import { closeToast, replaceToast, setToastUndoing, showActionToast } from "@/lib/feedback/toast";
import { hasWaitingDates, sendWaitingDates } from "@/lib/step-queue";
import { idsInside } from "@/lib/utils/ids-inside";
import { useLocaleStore } from "@/stores/locale-store";
import { forgetNew } from "@/stores/new-items-store";
import type { Bit, Node } from "@/types";

// The one owner of every Move to Trash and its Undo (SPEC §Move to Trash and Undo, Phase 60). Plain
// functions, not state of a component: the toast outlives the screen or window that raised it, so
// Undo works from any page. Nothing here ever sends a request again by itself.

export type TrashTarget = { id: string; type: "node" | "bit" };

const readItem = (store: DataStore, { id, type }: TrashTarget): Promise<Node | Bit | undefined> =>
  type === "node" ? store.getNode(id) : store.getBit(id);

// The items on their way, so a second press before the card has hidden sends nothing.
const moving = new Set<string>();

async function moveToTrash(target: TrashTarget): Promise<void> {
  if (moving.has(target.id)) return;
  moving.add(target.id);
  try {
    await moveOnce(target);
  } finally {
    moving.delete(target.id);
  }
}

async function moveOnce(target: TrashTarget): Promise<void> {
  const store = await getDataStore();
  const item = await readItem(store, target);
  // Already leaving (a second press on a card that fades out), or gone since the press.
  if (!item || item.deletedAt !== null || item.archivedAt !== null) return;
  // Built-in Nodes never go to Trash (D2).
  if ("systemRole" in item && item.systemRole !== null) return;

  const inside =
    target.type === "node"
      ? idsInside(target.id, await store.getAllActiveNodes(), await store.getAllActiveBits())
      : [];
  for (const id of [target.id, ...inside]) if (hasWaitingDates(id)) await sendWaitingDates(id);
  try {
    await (target.type === "node" ? store.softDeleteNode(target.id) : store.softDeleteBit(target.id));
  } catch (error) {
    // The refetch showed the item in Trash: the same as a confirmed move. Anything else has no Undo.
    if (!(error instanceof WriteOutcomeUnknownError && error.kept)) return dropReportedFailure(error);
  }
  // Not in Trash after all: the account was left before the answer (its titles show nowhere), or
  // another tab archived the item while this request was lost.
  const trashed = await readItem(store, target);
  if (!trashed || trashed.deletedAt === null) return;
  // Undo brings it back, and what comes back is not new, nor what was inside it (SPEC Grid cards, NEW).
  forgetNew([target.id, ...inside]);
  showUndo(target, item.title, inside.length, trashed.deletedAt);
}

type UndoResult = "back" | "elsewhere" | "offline" | "full" | "failed" | "insideFull" | "insideFailed" | "silent";

// `movedAt` is the time that the move gave the item. A project's Undo names it, so that everything of that
// move comes back also when something inside was restored first and brought the project back alone (Phase 69).
async function restoreItem(target: TrashTarget, movedAt: number): Promise<UndoResult> {
  const store = await getDataStore();
  // The row in Trash keeps the cell the item had when it left.
  const before = await readItem(store, target);
  if (!before) return "silent";

  let result: UndoResult = "back";
  try {
    await (target.type === "node" ? store.undoTrashNode(target.id, movedAt) : store.restoreBit(target.id));
  } catch (error) {
    if (error instanceof WriteOfflineError) return "offline";
    if (isReportedFailure(error)) return "silent";
    if (error instanceof WriteOutcomeUnknownError) {
      if (error.kept === null) return "silent";
      if (!error.kept) result = "failed";
    } else {
      result = error instanceof WriteRejectedError && error.rejection.code === "grid_full" ? "full" : "failed";
    }
  }

  const after = await readItem(store, target);
  // Gone, or on its way to Trash or to the Archive again meanwhile: nothing to say of its cell.
  if (!after || (result === "back" && (after.deletedAt !== null || after.archivedAt !== null))) return "silent";
  if (result === "back" && before.deletedAt !== null && (after.x !== before.x || after.y !== before.y)) return "elsewhere";
  // The project is back already, brought by something inside it: only the rest of the move is not.
  if (target.type === "node" && after.deletedAt === null) {
    if (result === "full") return "insideFull";
    if (result === "failed") return "insideFailed";
  }
  return result;
}

function showUndo(target: TrashTarget, title: string, inside: number, movedAt: number) {
  const { language } = useLocaleStore.getState();
  const rows = trashToastRows(language);
  const undoLabel = pickCopy(TOAST_PART_COPY, language).undo;
  const retryLabel = pickCopy(TRASH_TOAST_COPY, language).retry;

  // `putBack` shows the toast that was pressed again, with a new 6 seconds.
  const restore = async (putBack: () => void) => {
    setToastUndoing(id);
    switch (await restoreItem(target, movedAt).catch((): UndoResult => "silent")) {
      case "elsewhere":
        return replaceToast(id, { language, row: rows.nearestCell, args: [title] });
      case "offline":
        return putBack();
      case "full":
        return replaceToast(id, { language, row: rows.gridFull, args: [title] });
      case "insideFull":
        return replaceToast(id, { language, row: rows.insideFull, args: [title] });
      case "failed":
        return showFailed(rows.restoreFailed);
      case "insideFailed":
        return showFailed(rows.insideFailed);
      default:
        return closeToast(id);
    }
  };
  const undoToast = {
    language,
    row: rows.moved,
    args: [title, inside] as [string, number],
    action: { label: undoLabel, onPress: () => void restore(() => replaceToast(id, undoToast)) },
  };
  const showFailed = (row: typeof rows.restoreFailed | typeof rows.insideFailed) =>
    replaceToast(id, {
      language,
      row,
      args: [title],
      action: { label: retryLabel, onPress: () => void restore(() => showFailed(row)) },
    });
  const id: string = showActionToast(undoToast);
}

/** Moves a Node or Bit to Trash with no confirmation and shows its Undo toast. */
export function useMoveToTrash(): (target: TrashTarget) => Promise<void> {
  return moveToTrash;
}
