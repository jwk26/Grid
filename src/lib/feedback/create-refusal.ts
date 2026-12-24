import { createToastRows } from "@/lib/copy/feedback";
import { ITEM_WINDOW_COPY } from "@/lib/copy/item-window";
import { pickCopy } from "@/lib/copy/resource";
import {
  DeadlineConflictError,
  WriteOfflineError,
  WriteOutcomeUnknownError,
  WriteRejectedError,
} from "@/lib/db/write-errors";
import { isReportedFailure } from "@/lib/db/write-failure";
import { showActionToast, showToastIn } from "@/lib/feedback/toast";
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

/** Until the question about the parent's deadline comes (Task 304). */
const DEADLINE_STOPGAP = {
  ko: "상위 프로젝트의 마감일보다 늦어요. 날짜를 바꿔 주세요.",
  en: "It's due after its parent project. Change the date.",
} as const;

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
  if (error instanceof DeadlineConflictError) return line(DEADLINE_STOPGAP[language]);
  if (error instanceof WriteRejectedError) {
    const { code } = error.rejection;
    if (code === "account_limit") return line(kind === "node" ? copy.projectLimit : copy.taskLimit);
    if (TARGET_CANNOT_HOLD.has(code)) return { ...line(kind === "node" ? copy.noProjectHere : copy.parentGone), isTargetGone: true };
  }
  return line(copy.notCreated);
}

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
  showToastIn(language, createToastRows(language).failed, title);
}

/** A refused create that has no window to tell it in (the launcher, quick add): the account limit says why. */
export function reportCreateRefusal(error: unknown, title: string): void {
  if (isToldAlready(error, title)) return;
  if (error instanceof WriteRejectedError) {
    const { code, table } = error.rejection;
    if (code === "account_limit" && (table === "nodes" || table === "bits")) {
      const { language } = useLocaleStore.getState();
      return showToastIn(language, createToastRows(language).accountLimit, title, table === "nodes" ? "node" : "bit");
    }
  }
  showCreateFailed(title);
}
