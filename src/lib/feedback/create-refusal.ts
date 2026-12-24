import { ZodError } from "zod";
import {
  CREATE_DIALOG_DEADLINE_EXCEEDS_PARENT,
  createDialogAccountLimit,
  createDialogCannotHold,
  createDialogFailed,
  createToastRows,
} from "@/lib/copy/feedback";
import { ITEM_WINDOW_COPY } from "@/lib/copy/item-window";
import { pickCopy } from "@/lib/copy/resource";
import {
  DeadlineConflictError,
  WriteOfflineError,
  WriteOutcomeUnknownError,
  WriteRejectedError,
} from "@/lib/db/write-errors";
import { isReportedFailure, limitItemsOf } from "@/lib/db/write-failure";
import { showActionToast, showToastIn } from "@/lib/feedback/toast";
import type { Language } from "@/lib/locale/language";
import { useLocaleStore } from "@/stores/locale-store";

export type CreateRefusal =
  | { outcome: "kept" }
  | { outcome: "stay" }
  | { outcome: "line"; text: string }
  | { outcome: "other"; error: unknown };

export type CreateRefusalContext = {
  /** The typed title. */
  title: string;
  /**
   * The Node whose Grid receives the item, as in the no-empty-cell line (`Home` for a Node at L0),
   * or `null` when it is not known (a chosen parent no longer listed).
   */
  target: string | null;
  kind: "node" | "bit";
};

// Reasons a retry cannot change: the target itself refuses the item (R23).
const TARGET_CANNOT_HOLD = new Set(["invalid_target", "parent_inactive", "not_found"]);

/**
 * What a create dialog does with a failed create (SPEC §Feedback copy, Dialogs and shell). The
 * dialog passes `report: false` to the store, shows its inline line, keeps the typed title and
 * raises no toast. An unknown outcome shows the line when the refetch rolled the create back or did
 * not settle it; a kept create closes the dialog like a success.
 */
export function classifyCreateRefusal(
  error: unknown,
  { title, target, kind }: CreateRefusalContext,
): CreateRefusal {
  // Offline: the toast was shown by the store; the dialog stays open with its input and no line.
  if (error instanceof WriteOfflineError) return { outcome: "stay" };
  if (error instanceof WriteOutcomeUnknownError) {
    return error.kept === true ? { outcome: "kept" } : { outcome: "line", text: createDialogFailed(title) };
  }
  // The store turns the server's `deadline_exceeds_parent` into this class (`supabase-store.ts`).
  if (error instanceof DeadlineConflictError) {
    return { outcome: "line", text: CREATE_DIALOG_DEADLINE_EXCEEDS_PARENT[kind] };
  }
  if (error instanceof WriteRejectedError) {
    const { code, table, limit } = error.rejection;
    const items = limitItemsOf(table);
    if (code === "account_limit" && limit !== undefined && items) {
      return { outcome: "line", text: createDialogAccountLimit(limit, items) };
    }
    if (TARGET_CANNOT_HOLD.has(code) && target !== null) {
      return { outcome: "line", text: createDialogCannotHold(title, target) };
    }
    return { outcome: "line", text: createDialogFailed(title) };
  }
  // A validation error is the caller's to word; anything else the store or the API refused is
  // the retry line (never the raw API message).
  if (error instanceof ZodError) return { outcome: "other", error };
  return { outcome: "line", text: createDialogFailed(title) };
}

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
    if (TARGET_CANNOT_HOLD.has(code)) return line(kind === "node" ? copy.noProjectHere : copy.parentGone);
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
