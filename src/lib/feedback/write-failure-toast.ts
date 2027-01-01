import { favoriteToastRows, toastCopy, trashToastRows } from "@/lib/copy/feedback";
import type { WriteFailure } from "@/lib/db/write-failure";
import { showToast, showToastIn } from "@/lib/feedback/toast";
import { useLocaleStore } from "@/stores/locale-store";

/**
 * The toast for an ordinary write the store rolled back (SPEC §Toasts, Use (1); §Feedback copy).
 * The store calls it once per write, so no caller raises the same toast again.
 */
export function reportWriteFailure(failure: WriteFailure): void {
  const { kind, title, accountLimit } = failure;
  if (accountLimit) {
    showToast(toastCopy.accountLimit, title, accountLimit.limit, accountLimit.items);
    return;
  }
  switch (kind) {
    case "move":
      return showToast(toastCopy.rolledBackMove, title);
    case "edit":
      return showToast(toastCopy.rolledBackEdit, title);
    case "deadline":
      return showToast(toastCopy.rolledBackDeadline, title);
    case "deadline-extension":
      return showToast(toastCopy.rolledBackDeadlineExtension);
    case "completion":
      return showToast(toastCopy.rolledBackCompletion, title);
    case "create":
      return showToast(toastCopy.rolledBackCreate, title);
    case "trash": {
      // In the device language and under its own key (SPEC §Copy and Localization "Language").
      const { language } = useLocaleStore.getState();
      return showToastIn(language, trashToastRows(language).rolledBack, title);
    }
    case "archive":
      return showToast(toastCopy.rolledBackArchive, title);
    case "favorite-add":
    case "favorite-remove":
    case "favorite-move": {
      const { language } = useLocaleStore.getState();
      return showToastIn(language, favoriteToastRows(language)[kind], title);
    }
  }
}
