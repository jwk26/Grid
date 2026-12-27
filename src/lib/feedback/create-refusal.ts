import { createToastRows, toastCopy } from "@/lib/copy/feedback";
import { ITEM_WINDOW_COPY } from "@/lib/copy/item-window";
import { pickCopy } from "@/lib/copy/resource";
import {
  WriteOfflineError,
  WriteOutcomeUnknownError,
  WriteRejectedError,
} from "@/lib/db/write-errors";
import { isReportedFailure } from "@/lib/db/write-failure";
import { showActionToast, showNamedToast, showToast } from "@/lib/feedback/toast";
import type { Language } from "@/lib/locale/language";
import { useLocaleStore } from "@/stores/locale-store";

// Reasons a retry cannot change: the target itself refuses the item (R23).
const TARGET_CANNOT_HOLD = new Set(["invalid_target", "parent_inactive", "not_found"]);

/** Why the open idea window's save failed, or `null` when a toast said it already (offline). */
export function ideaRefusalLine(error: unknown, title: string, language: Language): string | null {
  if (error instanceof WriteOfflineError) return null;
  // The idea may be there: "try again" could make it twice. One known to be kept is the caller's success.
  if (error instanceof WriteOutcomeUnknownError && error.kept !== false) return createToastRows(language).unsettled.single(title);
  const copy = pickCopy(ITEM_WINDOW_COPY, language);
  return error instanceof WriteRejectedError && error.rejection.code === "account_limit" ? copy.ideaLimit : copy.notSaved;
}

export type WindowRefusal = {
  text: string;
  /** The item may be there after all. */
  isUnsettled: boolean;
  /** The project it would go into cannot hold it any more. */
  isTargetGone?: boolean;
};

/** Why the open create window's create failed, or `null` when a toast said it already (offline). */
export function windowRefusal(error: unknown, { title, kind }: { title: string; kind: "node" | "bit" }, language: Language): WindowRefusal | null {
  if (error instanceof WriteOfflineError) return null;
  if (error instanceof WriteOutcomeUnknownError && error.kept !== false) {
    return { text: createToastRows(language).unsettled.single(title), isUnsettled: true };
  }
  const copy = pickCopy(ITEM_WINDOW_COPY, language);
  const line = (text: string) => ({ text, isUnsettled: false });
  if (error instanceof WriteRejectedError) {
    const { code } = error.rejection;
    if (code === "account_limit") return line(kind === "node" ? copy.projectLimit : copy.taskLimit);
    if (TARGET_CANNOT_HOLD.has(code)) return { ...line(kind === "node" ? copy.noProjectHere : copy.parentGone), isTargetGone: true };
  }
  return line(copy.notCreated);
}

/** Why the open edit window's save failed, or `null` when a toast said it already (offline). */
export function editRefusal(error: unknown, { title, isMove }: { title: string; isMove: boolean }, language: Language): WindowRefusal | null {
  if (error instanceof WriteOfflineError) return null;
  if (error instanceof WriteOutcomeUnknownError && error.kept !== false) {
    return { text: createToastRows(language).unsettled.single(title), isUnsettled: true };
  }
  const copy = pickCopy(ITEM_WINDOW_COPY, language);
  // Without a move it is the item itself that is gone, and the window goes with it.
  const isTargetGone = isMove && error instanceof WriteRejectedError && TARGET_CANNOT_HOLD.has(error.rejection.code);
  return { text: isTargetGone ? copy.cannotMove : copy.notSaved, isUnsettled: false, isTargetGone };
}

/** An edit refused after its window was closed. `title` is the saved one. */
export function reportLateEditRefusal(error: unknown, title: string): void {
  if (!isToldAlready(error, title)) showEditFailed(title);
}

/** The rolled-back edit toast, in English until its row moves into the Korean copy. */
export const showEditFailed = (title: string): void => showToast(toastCopy.rolledBackEdit, title);

/** A title over its limit that went with its window: a toast of its own, so that it can still be read. */
export const showTitleDropped = (title: string): void => showNamedToast("en", toastCopy.rolledBackEdit, title);

/**
 * A create refused after its dialog was closed: told as any rolled back create is (user, 2026-12-23). An
 * unknown outcome that is kept has nothing to tell; the offline toast was shown.
 */
export function reportLateCreateRefusal(error: unknown, title: string): void {
  if (isToldAlready(error, title)) return;
  showCreateFailed(title);
}

/** Nothing is left to tell, or it was an outcome that did not settle, told here: the item may be there. */
function isToldAlready(error: unknown, title: string): boolean {
  if (error instanceof WriteOfflineError || isReportedFailure(error)) return true;
  if (!(error instanceof WriteOutcomeUnknownError) || error.kept === false) return false;
  if (error.kept === null) {
    const { language } = useLocaleStore.getState();
    // Each its own toast: creates that end together would leave only the last name to read.
    showActionToast({ language, row: createToastRows(language).unsettled, args: [title] });
  }
  return true;
}

/** The rolled-back create toast, in the device language. */
export function showCreateFailed(title: string): void {
  const { language } = useLocaleStore.getState();
  showNamedToast(language, createToastRows(language).failed, title);
}

/**
 * The date of a step was saved and its place by it was not. `error`: `null` when nothing was sent, as the connection is
 * down.
 */
export function reportStepOrderFailure(error: unknown, title: string): void {
  if (error !== null && !(error instanceof WriteOfflineError) && isToldAlready(error, title)) return;
  const { language } = useLocaleStore.getState();
  showNamedToast(language, createToastRows(language).stepNotPlaced, title);
}

/** A refused create that has no window to tell it in (the launcher, quick add, a new step): the account limit says why. */
export function reportCreateRefusal(error: unknown, title: string): void {
  if (isToldAlready(error, title)) return;
  if (error instanceof WriteRejectedError) {
    const { code, table } = error.rejection;
    const kind = table === "nodes" ? "node" : table === "bits" ? "bit" : table === "chunks" ? "step" : null;
    if (code === "account_limit" && kind !== null) {
      const { language } = useLocaleStore.getState();
      return showNamedToast(language, createToastRows(language).accountLimit, title, kind);
    }
  }
  showCreateFailed(title);
}
