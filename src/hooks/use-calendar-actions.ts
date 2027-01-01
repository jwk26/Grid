"use client";

import { clearStepDate, giveStepDate, isKept } from "@/hooks/give-step-date";
import { readAccountAgain, whileClearing, whyOffline } from "@/hooks/read-account-again";
import { chunkActions } from "@/hooks/use-chunk-actions";
import { afterWaitingDue, newestDues, showTask, takeNewDue, unshowTask, waitingDues, type WaitingDue } from "@/hooks/waiting-due";
import { clearedDateRows, TOAST_PART_COPY, TRASH_TOAST_COPY } from "@/lib/copy/feedback";
import { pickCopy } from "@/lib/copy/resource";
import { getDataStore } from "@/lib/db/datastore";
import { DeadlineConflictError, WriteOfflineError, WriteOutcomeUnknownError, WriteRejectedError } from "@/lib/db/write-errors";
import { isReportedFailure } from "@/lib/db/write-failure";
import { tellDeadlineFailure } from "@/lib/feedback/deadline-failure";
import { closeToast, replaceToast, setToastUndoing, showActionToast } from "@/lib/feedback/toast";
import { stepQueue } from "@/lib/step-queue";
import type { CalendarDropItem } from "@/lib/utils/calendar-drop";
import { calendarRows, type CalendarRows } from "@/lib/utils/calendar-list";
import type { Due } from "@/lib/utils/deadline-question";
import { useLocaleStore } from "@/stores/locale-store";
import type { Bit, Chunk, Node } from "@/types";

// The one owner of a cleared date on the Calendar and of its Undo (SPEC Calendar, Clearing a date; Phase 75). Plain
// functions, not state of a component: the toast outlives the page that raised it. Nothing is sent again by itself.

/** The item whose date goes, a step with its task. */
export type ClearTarget = { id: string; type: "node" | "bit" } | { id: string; type: "chunk"; taskId: string };
type StepTarget = Extract<ClearTarget, { type: "chunk" }>;
type DatedTarget = Exclude<ClearTarget, StepTarget>;

export const readRows = async (): Promise<CalendarRows> => calendarRows(await (await getDataStore()).getCalendarItems());
export const itemOf = ({ id, type }: CalendarDropItem, rows: CalendarRows): Node | Bit | Chunk | undefined =>
  (type === "node" ? rows.nodes : type === "bit" ? rows.bits : rows.chunks).find((row) => row.id === id);
export const isPastParent = (error: unknown): boolean =>
  error instanceof DeadlineConflictError || (error instanceof WriteRejectedError && error.rejection.code === "deadline_exceeds_parent");

const languageNow = () => useLocaleStore.getState().language;
const dueOf = (item: Node | Bit | Chunk): Due =>
  "time" in item ? { deadline: item.time, deadlineAllDay: item.timeAllDay } : { deadline: item.deadline, deadlineAllDay: item.deadlineAllDay };
/** The item as this tab has it now; `undefined` once it has gone, was trashed or archived, or the account was left. */
async function readNow(target: ClearTarget): Promise<{ title: string; due: Due } | undefined> {
  const item = itemOf(target, await readRows());
  return item && { title: item.title, due: dueOf(item) };
}

/** One call, its refusal told by the caller. */
async function writeDue({ id, type }: DatedTarget, due: Due): Promise<void> {
  const store = await getDataStore();
  const options = { report: false, language: languageNow() } as const;
  // A project is not held to the one above it, as by a drop (SCHEMA Hook 2).
  await (type === "node" ? store.updateNode(id, due, options) : store.updateBit(id, due, options));
}

/** Clears the date of an item and tells it once the server has confirmed it. Without one nothing is sent or said. */
export async function clearDate(target: ClearTarget): Promise<void> {
  if (target.type === "chunk") return clearStep(target);
  const { id } = target;
  // Its own object each time: a later clear is a newer choice than this one.
  const none: Due = { deadline: null, deadlineAllDay: false };
  const last = newestDues.get(id);
  // What still waits is not wanted any more, or it would come after the clear.
  takeNewDue(id, none);
  const before = await readNow(target);
  if (before === undefined || before.due.deadline === null) {
    // Nothing was cleared, so this is no newer choice: a clear on its way is still told, and an Undo can be tried again.
    // A project's Undo that still reads the account ends by it; a task's has ended with its date that waited.
    if (last !== undefined && (last.deadline === null || target.type === "bit") && newestDues.get(id) === none) newestDues.set(id, last);
    return;
  }
  const { error, taken } = await whileClearing(target.type === "node" ? "nodes" : "bits", id, () => writeDue(target, none));
  const isNewest = newestDues.get(id) === none;
  if (error !== null && !isKept(error)) return tellDeadlineFailure(error, before.title, { isReplaced: !isNewest, hasPulled: false });
  if (isNewest && taken !== null) await tellCleared(target, before.title, taken, none);
}

function clearStep(target: StepTarget): void {
  const queue = stepQueue(target.taskId);
  // Cleared already, without an answer yet.
  if (queue.getShown().get(target.id)?.deadline === null) return;
  const mark = queue.choose(target.id);
  clearStepDate(mark, {
    bitId: target.taskId,
    language: languageNow(),
    actions: chunkActions,
    onCleared: ({ title, due }) => void (queue.isNewest(mark) && tellCleared(target, title, due)),
  });
}

/** The toast of an item's last clear: the one before it has nothing more to bring back. */
const lastToasts = new Map<string, string>();

/** `clear`: what stands for it in `newestDues`. */
async function tellCleared(target: ClearTarget, title: string, due: Due, clear: Due | null = null): Promise<void> {
  // Gone by now, or dated again in another tab: there is nothing to put back.
  if ((await readNow(target))?.due.deadline !== null) return;
  const older = lastToasts.get(target.id);
  if (older !== undefined) closeToast(older);
  lastToasts.set(target.id, showUndo(target, title, due, clear));
}

type UndoResult = "late" | "failed" | "offline" | "silent";

const resultOf = (error: unknown): UndoResult => {
  if (error instanceof WriteOfflineError) return "offline";
  if (error === null || isReportedFailure(error) || (error instanceof WriteOutcomeUnknownError && error.kept !== false)) return "silent";
  if (error instanceof WriteRejectedError && error.rejection.code === "not_found") return "silent";
  return isPastParent(error) ? "late" : "failed";
};

/** Once the account is read again: why the date may not go, or `null`. Another device may have given the item one. */
async function whyNotBack(target: ClearTarget): Promise<UndoResult | null> {
  const language = languageNow();
  const unread = whyOffline(language) ?? (await readAccountAgain(language));
  if (unread !== null) return resultOf(unread);
  // The date of its task is still on its way, and decides.
  if (target.type === "chunk") await afterWaitingDue(target.taskId);
  return (await readNow(target))?.due.deadline === null ? null : "silent";
}

/** What an Undo came to, and whether a newer choice was made for the item since. */
type Undone = { result: UndoResult; isNewest: () => boolean };
const LEFT_ALONE: Undone = { result: "silent", isNewest: () => false };

/** Seen before the account is read: it has a date, also one on its way, or has gone. Nothing is registered or shown then. */
const isLeftAlone = async (target: ClearTarget) => (await readNow(target))?.due.deadline !== null;

async function putBack(target: DatedTarget, { deadline, deadlineAllDay }: Due, clear: Due | null): Promise<Undone> {
  const { id, type } = target;
  if ((await isLeftAlone(target)) || waitingDues.has(id)) return LEFT_ALONE;
  // Cleared again since, and that has no answer yet: its own toast comes.
  const newest = newestDues.get(id);
  if (newest !== undefined && newest.deadline === null && newest !== clear) return LEFT_ALONE;
  // Its own object: nothing else is the same choice.
  const due: Due = { deadline, deadlineAllDay };
  takeNewDue(id, due);
  const isNewest = () => newestDues.get(id) === due && !waitingDues.has(id);
  let settle: (isSent: boolean) => void = () => {};
  const mine: WaitingDue = { due, sent: new Promise((resolve) => (settle = resolve)) };
  // A project has no date that waits: nothing else on the Calendar holds one back.
  const isWaiting = type === "bit";
  const isMine = () => newestDues.get(id) === due && (!isWaiting || waitingDues.get(id) === mine);
  if (isWaiting) {
    waitingDues.set(id, mine);
    showTask(id, due);
  }
  try {
    const why = await whyNotBack(target).catch((): UndoResult => "failed");
    if (!isMine()) return LEFT_ALONE;
    if (isWaiting) waitingDues.delete(id);
    if (why !== null) return { result: why, isNewest };
    const sending = writeDue(target, due).then(
      () => null,
      (refusal: unknown) => refusal,
    );
    settle(true);
    return { result: resultOf(await sending), isNewest };
  } finally {
    settle(false);
    unshowTask(id, due);
  }
}

async function putStepBack(target: StepTarget, { deadline, deadlineAllDay }: Due): Promise<Undone> {
  const { id, taskId } = target;
  const queue = stepQueue(taskId);
  // A date of it, or another clear, is on its way.
  if ((await isLeftAlone(target)) || queue.getShown().has(id)) return LEFT_ALONE;
  const due: Due = { deadline, deadlineAllDay };
  const mark = queue.choose(id);
  const result = await new Promise<UndoResult>((resolve) => {
    giveStepDate(mark, {
      bitId: taskId,
      due,
      takesPlace: false,
      agreed: null,
      language: languageNow(),
      actions: chunkActions,
      check: async () => {
        const why = await whyNotBack(target).catch((): UndoResult => "failed");
        // Before the queue forgets it, which ends it without a word.
        return why === null ? null : (resolve(why), () => {});
      },
      onEnd: (error) => resolve(resultOf(error)),
    });
    // The queue says nothing of a date that it drops unsent, or that a newer one replaced: the step shows it no more.
    const unsubscribe = queue.subscribe(() => {
      if (queue.getShown().get(id) === due) return;
      unsubscribe();
      resolve("silent");
    });
  });
  return { result, isNewest: () => queue.isNewest(mark) };
}

function showUndo(target: ClearTarget, title: string, due: Due, clear: Due | null): string {
  const language = languageNow();
  const rows = clearedDateRows(language)[target.type === "chunk" ? "step" : "item"];
  const args: [string] = [title];
  const undoLabel = pickCopy(TOAST_PART_COPY, language).undo;
  const retryLabel = pickCopy(TRASH_TOAST_COPY, language).retry;

  /** `again` shows the toast that was pressed, for another 6 seconds. */
  const undo = async (again: () => void) => {
    setToastUndoing(id);
    const { result, isNewest } = await (target.type === "chunk" ? putStepBack(target, due) : putBack(target, due, clear)).catch(() => LEFT_ALONE);
    // A newer choice, or the item gone by now: nothing is left to say, nor to try again.
    if (result === "silent" || !isNewest() || (await readNow(target).catch(() => undefined)) === undefined) return closeToast(id);
    if (result === "offline") return again();
    if (result === "late") return replaceToast(id, { language, row: rows.late, args });
    showFailed();
  };
  const cleared = { language, row: rows.cleared, args, action: { label: undoLabel, onPress: () => void undo(() => replaceToast(id, cleared)) } };
  const showFailed = () =>
    replaceToast(id, {
      language,
      row: rows.failed,
      args,
      action: { label: retryLabel, onPress: () => void undo(showFailed) },
    });
  const id: string = showActionToast(cleared);
  return id;
}

const unscheduleNode = (id: string) => clearDate({ id, type: "node" });
const unscheduleBit = (id: string) => clearDate({ id, type: "bit" });
const unscheduleChunk = (step: { id: string; parentId: string }) => clearDate({ id: step.id, type: "chunk", taskId: step.parentId });

/** For the buttons of a card. */
export function useCalendarActions() {
  return { unscheduleNode, unscheduleBit, unscheduleChunk };
}
