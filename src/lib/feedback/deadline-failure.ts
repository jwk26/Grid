import { createToastRows, toastCopy } from "@/lib/copy/feedback";
import { WriteOutcomeUnknownError } from "@/lib/db/write-errors";
import { isReportedFailure } from "@/lib/db/write-failure";
import { showNamedToast, showToast } from "@/lib/feedback/toast";
import { useLocaleStore } from "@/stores/locale-store";

/**
 * A deadline saved with `report: false` that did not hold, told by its caller, who knows of a newer one. `isReplaced`:
 * that one was sent since, so "the previous one is back" would be untrue; only what was to move along is told then.
 */
export function tellDeadlineFailure(
  error: unknown,
  title: string,
  { isReplaced, isExtended = false, hasPulled }: { isReplaced: boolean; isExtended?: boolean; hasPulled: boolean },
): void {
  // Told already (offline, the account gone), or kept, or not known.
  if (isReportedFailure(error) || (error instanceof WriteOutcomeUnknownError && error.kept !== false)) return;
  if (!isReplaced) return isExtended ? showToast(toastCopy.rolledBackDeadlineExtension) : showToast(toastCopy.rolledBackDeadline, title);
  if (!hasPulled) return;
  const { language } = useLocaleStore.getState();
  showNamedToast(language, createToastRows(language).pullNotSaved, title);
}
