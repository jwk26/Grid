"use client";

import { pickCopy } from "@/lib/copy/resource";
import { TOAST_PART_COPY, trashToastRows, TRASH_TOAST_COPY } from "@/lib/copy/feedback";
import { getDataStore, type DataStore } from "@/lib/db/datastore";
import { WriteOfflineError, WriteOutcomeUnknownError, WriteRejectedError } from "@/lib/db/write-errors";
import { dropReportedFailure, isReportedFailure } from "@/lib/db/write-failure";
import { closeToast, replaceToast, setToastUndoing, showActionToast } from "@/lib/feedback/toast";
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

type UndoResult = "back" | "elsewhere" | "offline" | "full" | "failed" | "silent";

async function restoreItem(target: TrashTarget): Promise<UndoResult> {
  const store = await getDataStore();
  // The row in Trash keeps the cell the item had when it left.
  const before = await readItem(store, target);
  if (!before) return "silent";

  let result: UndoResult = "back";
  try {
    await (target.type === "node" ? store.restoreNode(target.id) : store.restoreBit(target.id));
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
  if (!after) return "silent";
  if (result === "back" && (after.x !== before.x || after.y !== before.y)) return "elsewhere";
  return result;
}

type Undone = { result: UndoResult; title: string };

// The Undo of one move, which sent its items at one time (`movedAt`). A project that something inside it
// has brought back already came back alone (Phase 69), and the server's restore of a live project does
// nothing: what the move sent and is still in Trash is then restored too, each item by a call of its own.
// What is left is read again before each call: an answer can show more of it, and a project that is on its
// way to Trash again has left the view, so nothing inside it is brought back over that later move. The first
// item that does not come back ends it, and the toast names that one.
async function undoMove(target: TrashTarget, title: string, movedAt: number): Promise<Undone> {
  const own = await restoreItem(target);
  if (target.type === "bit" || (own !== "back" && own !== "elsewhere")) return { result: own, title };

  const store = await getDataStore();
  const tried = new Set<string>();
  const nextLeft = async (): Promise<{ target: TrashTarget; title: string } | null> => {
    const { nodes, bits } = await store.getTrashedItems();
    for (const item of [...nodes, ...bits]) {
      if (item.deletedAt !== movedAt || tried.has(item.id)) continue;
      if (item.parentId !== null && (await store.getNode(item.parentId))?.deletedAt !== null) continue;
      return { target: { id: item.id, type: "level" in item ? "node" : "bit" }, title: item.title };
    }
    return null;
  };
  for (let item = await nextLeft(); item; item = await nextLeft()) {
    tried.add(item.target.id);
    const result = await restoreItem(item.target);
    if (result === "back" || result === "elsewhere") continue;
    // Deleted for good meanwhile: the others can still come back.
    if (result === "silent" && !(await readItem(store, item.target))) continue;
    return { result, title: item.title };
  }
  // The account was left, or the project went to Trash again: nothing to say of its cell.
  const now = await readItem(store, target);
  return { result: now?.deletedAt === null ? own : "silent", title };
}

function showUndo(target: TrashTarget, title: string, inside: number, movedAt: number) {
  const { language } = useLocaleStore.getState();
  const rows = trashToastRows(language);
  const undoLabel = pickCopy(TOAST_PART_COPY, language).undo;
  const retryLabel = pickCopy(TRASH_TOAST_COPY, language).retry;

  // `putBack` shows the toast that was pressed again, with a new 6 seconds.
  const restore = async (putBack: () => void) => {
    setToastUndoing(id);
    const undone = await undoMove(target, title, movedAt).catch((): Undone => ({ result: "silent", title }));
    switch (undone.result) {
      case "elsewhere":
        return replaceToast(id, { language, row: rows.nearestCell, args: [title] });
      case "offline":
        return putBack();
      case "full":
        return replaceToast(id, { language, row: rows.gridFull, args: [undone.title] });
      case "failed":
        return showFailed(undone.title);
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
  const showFailed = (failed: string) =>
    replaceToast(id, {
      language,
      row: rows.restoreFailed,
      args: [failed],
      action: { label: retryLabel, onPress: () => void restore(() => showFailed(failed)) },
    });
  const id: string = showActionToast(undoToast);
}

/** Moves a Node or Bit to Trash with no confirmation and shows its Undo toast. */
export function useMoveToTrash(): (target: TrashTarget) => Promise<void> {
  return moveToTrash;
}
