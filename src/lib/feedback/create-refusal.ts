import { ZodError } from "zod";
import {
  CREATE_DIALOG_DEADLINE_EXCEEDS_PARENT,
  createDialogAccountLimit,
  createDialogCannotHold,
  createDialogFailed,
  toastCopy,
} from "@/lib/copy/feedback";
import {
  DeadlineConflictError,
  WriteOfflineError,
  WriteOutcomeUnknownError,
  WriteRejectedError,
} from "@/lib/db/write-errors";
import { isReportedFailure, limitItemsOf } from "@/lib/db/write-failure";
import { showToast } from "@/lib/feedback/toast";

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
   * or `null` when it is not known (the Scratch capture modal; a chosen parent no longer listed).
   */
  target: string | null;
  kind: "node" | "bit";
};

// Reasons a retry cannot change: the target itself refuses the item (R23).
const TARGET_CANNOT_HOLD = new Set(["invalid_target", "parent_inactive", "not_found"]);

/**
 * What a create dialog does with a failed create (SPEC §Feedback copy, Dialogs and shell). The
 * dialog passes `report: false` to the store, shows its inline line, keeps the typed title and
 * raises no toast. An unknown outcome shows the line only if the refetch rolled the create back;
 * a kept create closes the dialog like a success.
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

/**
 * A create refused after its dialog was closed: told as any rolled back create is (user, 2026-12-23). An
 * unknown outcome that is kept, or not settled, has nothing to tell; the offline toast was shown.
 */
export function reportLateCreateRefusal(error: unknown, title: string): void {
  if (error instanceof WriteOutcomeUnknownError && error.kept !== false) return;
  if (error instanceof WriteOfflineError || isReportedFailure(error)) return;
  showToast(toastCopy.rolledBackCreate, title);
}
