// The mark that this device has shown the deepest-level notice (SPEC §Deepest-level notice; `CLAUDE.md` Rule 1):
// a device's, whatever the account. Without storage it lasts as long as the page.

export const DEEPEST_NOTICE_KEY = "griddo-deepest-notice-seen";

let isSeenHere = false;

export function isDeepestNoticeSeen(): boolean {
  if (isSeenHere) return true;
  try {
    return localStorage.getItem(DEEPEST_NOTICE_KEY) !== null;
  } catch {
    return false;
  }
}

export function markDeepestNoticeSeen(): void {
  isSeenHere = true;
  try {
    localStorage.setItem(DEEPEST_NOTICE_KEY, "1");
  } catch {
    // Blocked or full: the page remembers it.
  }
}
