import { APP_NAME } from "@/lib/constants";
import type { Language } from "@/lib/locale/language";
import { settleParticle, settlePlaceParticle } from "@/lib/locale/particles";
import { defineCopy, fill, fillName, pickCopy } from "./resource";

// Toast, app-state and blocking copy (SPEC §Feedback copy). Later tasks add
// their sentences here.

// What a server-confirmed control's loader says while it waits (SPEC §Write feel, group 3).
export const PENDING_SENTENCE = {
  restore: "Restoring…",
  permanentDelete: "Deleting…",
  emptyTrash: "Emptying Trash…",
  promote: "Promoting…",
  deleteStep: "Deleting…",
} as const;

/** The tab title of a page: `{name} – {app name}`, or the app name alone when there is no page name. */
export function tabTitle(pageName?: string | null): string {
  return pageName ? `${pageName} – ${APP_NAME}` : APP_NAME;
}

// The account window's title for an account without a name.
export const ACCOUNT_BUTTON_LABEL = "Account";

// App-level screens (SPEC §Feedback copy, App-level screens).
export const LOADING = { title: "Loading your grid…" } as const;

const UNREACHABLE_REASON = "The server can't be reached. Check your connection and try again.";

export const LOAD_FAILURE = {
  title: "Couldn't load your grid.",
  reason: {
    unreachable: UNREACHABLE_REASON,
    other: "Something went wrong while loading.",
  },
  retry: "Retry",
} as const;

// The Grid of a route the account cannot use (SPEC §Feedback copy, Dialogs and shell; ST18, ST30).
export const GRID_UNAVAILABLE = {
  title: "Couldn't open this Grid.",
  reason: "It may have been deleted, moved to Trash or archived, or it may belong to another account.",
  goHome: "Go to Home",
} as const;

export const GUEST_CREATION_FAILURE = {
  title: "Couldn't start a guest session.",
  reason: {
    turnstile: "The security check didn't pass.",
    "rate-limit": "Too many guest sessions were started from this network. Try again later.",
    unreachable: UNREACHABLE_REASON,
    other: "Something went wrong while loading.",
  },
  retry: "Retry",
} as const;

export const SECURITY_CHECK = {
  title: "Confirm you're human to continue.",
} as const;

export const SESSION_EXPIRED = {
  account: {
    title: "Your sign-in expired.",
    reason: "Your saved data is safe. The last change may not have been saved.",
  },
  guest: {
    title: "Your guest session ended.",
    reason: "Guest data may have been deleted. You can start a new guest session or sign in.",
  },
  continueAsGuest: "Continue as guest",
} as const;

// The deletion-grace dialog (SPEC §Deletion-grace dialog, §Feedback copy; DESIGN_TOKENS BK-7).
export const DELETION_GRACE = {
  title: "This account will be deleted",
  /** `<time>` is the request plus 24 hours, in the user's time zone and locale. */
  deadline: (time: string) => `You can cancel until ${time}.`,
  countdownLabel: "left to cancel",
  zero: "The deletion can start at any time now.",
  cancel: "Cancel deletion",
  continueAsGuest: "Continue as guest",
  cancelFailed: "Couldn't cancel the deletion. Try again.",
} as const;

// The narrow-window notice (SPEC §Account entry step 1, §Feedback copy; S42 (4)).
export const NARROW_WINDOW = {
  title: "Please use a larger window.",
  reason: "Grid needs a window at least 1024 pixels wide, such as a desktop browser.",
} as const;

export const ACCOUNT_DELETED = {
  title: "This account was deleted.",
  reason: "Its data is gone. You can continue as a guest.",
  continueAsGuest: "Continue as guest",
} as const;

// The account modal (SPEC §Feedback copy, Account modal). `deleteFailed` is the confirmation's inline
// line when the request failed or its outcome is not known; `close` is the modal's Close button.
export const ACCOUNT_MODAL = {
  guest: {
    heading: "You're browsing as a guest",
    retention: "Guest data is deleted 7 days after your last visit.",
    signInNote: "Signing in opens a new, empty account. Guest data isn't moved to it.",
    signInError: "Sign-in didn't complete. You're still browsing as a guest.",
    signInGithub: "Sign in with GitHub",
    signInGoogle: "Sign in with Google",
  },
  privacy:
    "Grid keeps your tasks in a Supabase database in Seoul. Signing in with GitHub or Google gives Grid your name, email address and profile picture, used only to identify your account. Signed-in accounts are also backed up every day to Cloudflare, outside the main database. A Cloudflare Turnstile check protects guest sign-in. You can delete your account and all its data, backups included, at any time.",
  account: { signOut: "Sign out", deleteAccount: "Delete account" },
  confirm: {
    title: "Delete your account?",
    body: "You can cancel within 24 hours by signing in again. After that, your account, its data and its backups are deleted.",
    delete: "Delete account",
    cancel: "Cancel",
    deleteFailed: "Couldn't delete your account. Try again.",
  },
  close: "Close",
} as const;

// The row Backup and its dialog (SPEC §Feedback copy, Backup; Phases 52-53). `<time>` is a
// timestamp in the user's time zone and locale; only a daily list entry shows its date slot's UTC
// date, through `formatBackupDate` below (Phase 56).
export const BACKUP_BUTTON_LABEL = "Backup";

export function formatBackupTime(ms: number, locale?: string, timeZone?: string): string {
  return new Intl.DateTimeFormat(locale, { dateStyle: "medium", timeStyle: "short", timeZone }).format(new Date(ms));
}

/**
 * A daily backup's date slot, `YYYY-MM-DD` (the list name), as `Sat, Nov 7, 2026`: formatted in UTC,
 * never in the viewer's zone, with no time (SPEC §Feedback copy, backup list entry, daily). Takes the
 * name, not `at`, so the label stays right whatever `at` an older function sent.
 */
export function formatBackupDate(name: string, locale?: string): string {
  return new Intl.DateTimeFormat(locale, { weekday: "short", year: "numeric", month: "short", day: "numeric", timeZone: "UTC" }).format(
    new Date(`${name}T00:00:00Z`),
  );
}

export const BACKUP_COPY = {
  checking: "Checking…",
  running: "Backing up…",
  green: (time: string) => `Backed up. Latest backup: ${time}`,
  yellow: (time: string) => `No backup check in over 7 days. Latest backup: ${time}`,
  gray: "Not backed up yet. The first backup runs within a day.",
  red: "The last backup failed.",
  redReason: (reason: string | null) =>
    reason === "too_large" ? "This account is too large to back up." : "It runs again tomorrow.",
  readFailed: "Couldn't check the backup status.",
  checkAgain: "Check again",
  backUpNow: "Back Up Now",
  close: "Close",
  unchanged: (time: string) => `No changes since the latest backup (${time}).`,
  rateLimited: "Try again in a few minutes.",
  stillFinishing: "Still finishing…",
  notStarted: "The backup didn't start. Try again.",
  privacy:
    "Backups are stored with Cloudflare, outside the main database. We keep your 7 latest backups and one a week for 4 weeks before them. Deleting your account deletes them.",
  restore: {
    action: "Restore…",
    listTitle: "Restore a backup",
    preRestoreEntry: (time: string) => `Before restore, ${time}`,
    emptyList: "No backups yet.",
    listFailed: "Couldn't load the backups.",
    confirm: (time: string) =>
      `This replaces everything in this account with the backup from ${time}. The current state is saved first, so you can undo this.`,
    confirmAction: "Restore",
    cancel: "Cancel",
    accountChanged: "This account changed while restoring. Try again.",
    unsupportedFormat: "This backup comes from an older version of Grid and can't be restored.",
    notApplied: "The backup wasn't applied. Your data is unchanged.",
  },
} as const;

// The restoring screen (SPEC §Account backup, Restore; DESIGN_TOKENS BK-6).
export const RESTORING_COPY = {
  title: "Restoring a backup",
  reason: "Don't close this tab. Grid opens again when it's done.",
  otherTitle: "A backup is being restored in another tab",
  otherReason: "Grid opens again with the restored data when it's done.",
  steps: { saving: "Saving the current state", getting: "Getting the backup", applying: "Applying the backup" },
  stepsLabel: "Restore steps",
} as const;

// The toast part's own strings (Phase 60, Task 285): 알림-1 and 알림-4 of the copy table, in the
// language the toast was raised in.
export interface ToastPartCopy {
  undo: string;
  undoing: string;
}

export const TOAST_PART_COPY = defineCopy<ToastPartCopy>({
  undo: { ko: "되돌리기", en: "Undo" },
  undoing: { ko: "되돌리는 중…", en: "Undoing…" },
});

/** The copy table's row of each key (`copy-table.test.ts`). */
export const TOAST_PART_ROWS: Record<string, keyof ToastPartCopy> = { "알림-1": "undo", "알림-4": "undoing" };

// Toasts (SPEC §Feedback copy, Toasts). A row is one kind of toast: `key` is what the toast helper
// groups by (a repeat of a key while it is visible updates the one toast), `tone` belongs to the
// key. `counted` is the form for a count above one; a row without it shows the latest single text.
export type ToastTone = "success" | "failure" | "warning";
export type ToastRowGlyph = "wifi-off" | "trash";

export type ToastRow<Args extends unknown[] = []> = {
  key: string;
  tone: ToastTone;
  /** The icon the toast carries instead of its tone's default. */
  glyph?: ToastRowGlyph;
  single: (...args: Args) => string;
  counted?: (count: number) => string;
};

// The rolled-back rows share one key, so a burst of different failed writes shows one counted toast.
const ROLLED_BACK = "rolled-back";
const rolledBackCounted = (count: number) => `Couldn't save ${count} changes. They were put back.`;

export const toastCopy = {
  rolledBackMove: {
    key: ROLLED_BACK,
    tone: "failure",
    single: (title: string) => `Couldn't move “${title}”. It's back where it was.`,
    counted: rolledBackCounted,
  },
  rolledBackEdit: {
    key: ROLLED_BACK,
    tone: "failure",
    single: (title: string) => `Couldn't save the change to “${title}”. The saved version is back.`,
    counted: rolledBackCounted,
  },
  rolledBackDeadline: {
    key: ROLLED_BACK,
    tone: "failure",
    single: (title: string) => `Couldn't change the deadline of “${title}”. The previous one is back.`,
    counted: rolledBackCounted,
  },
  rolledBackDeadlineExtension: {
    key: ROLLED_BACK,
    tone: "failure",
    single: () => "Couldn't change the deadlines. The previous ones are back.",
    counted: rolledBackCounted,
  },
  rolledBackCompletion: {
    key: ROLLED_BACK,
    tone: "failure",
    single: (title: string) => `Couldn't update “${title}”. It's back as it was.`,
    counted: rolledBackCounted,
  },
  rolledBackCreate: {
    key: ROLLED_BACK,
    tone: "failure",
    single: (title: string) => `Couldn't create “${title}”. It was removed.`,
    counted: rolledBackCounted,
  },
  rolledBackArchive: {
    key: ROLLED_BACK,
    tone: "failure",
    single: (title: string) => `Couldn't archive “${title}”. It's back in place.`,
    counted: rolledBackCounted,
  },
  accountLimit: {
    key: "account-limit",
    tone: "failure",
    single: (title: string, limit: number, items: string) =>
      `Couldn't create “${title}”. This account has reached its limit of ${limit} ${items}.`,
    counted: (count: number) => `Couldn't create ${count} items. This account has reached its limit.`,
  },
  offlineWrite: {
    key: "offline-write",
    tone: "warning",
    glyph: "wifi-off",
    single: () => "You're offline. Changes can't be saved right now.",
    counted: (count: number) => `You're offline. ${count} changes weren't saved.`,
  },
  restoreSucceeded: {
    key: "restore-succeeded",
    tone: "success",
    single: (title: string) => `Restored “${title}”.`,
    counted: (count: number) => `Restored ${count} items.`,
  },
  restoreBlocked: {
    key: "restore-blocked",
    tone: "failure",
    single: (title: string) => `Couldn't restore “${title}”. Its Grid has no empty cell.`,
  },
  restoreFailed: {
    key: "restore-failed",
    tone: "failure",
    single: (title: string) => `Couldn't restore “${title}”. It's still in Trash.`,
  },
  permanentDeleteSucceeded: {
    key: "permanent-delete-succeeded",
    tone: "success",
    single: (title: string) => `Deleted “${title}” permanently.`,
    counted: (count: number) => `Deleted ${count} items permanently.`,
  },
  permanentDeleteFailed: {
    key: "permanent-delete-failed",
    tone: "failure",
    single: (title: string) => `Couldn't delete “${title}”. It's still in Trash.`,
  },
  emptyTrashSucceeded: {
    key: "empty-trash-succeeded",
    tone: "success",
    single: () => "Trash emptied.",
  },
  emptyTrashFailed: {
    key: "empty-trash-failed",
    tone: "failure",
    single: () => "Couldn't empty Trash. Nothing was deleted.",
  },
  stepDeleteFailed: {
    key: "step-delete-failed",
    tone: "failure",
    single: (title: string) => `Couldn't delete “${title}”. It's still there.`,
  },
  archiveRestoreFailed: {
    key: "archive-restore-failed",
    tone: "failure",
    single: (title: string) => `Couldn't restore “${title}”. It's still in Archive.`,
  },
  accountDeletionScheduled: {
    key: "account-deleted",
    tone: "success",
    single: () => "Your account will be deleted after 24 hours. Sign in again to cancel.",
  },
} as const satisfies Record<string, ToastRow<never[]>>;

// Move to Trash and its Undo (Phase 60, Task 286; SPEC §Move to Trash and Undo): rows of the copy
// table in both languages, raised in the device language even over a screen not yet redrawn. The
// Trash screen's own restore keeps today's English rows above until the Trash phase.
export interface TrashToastCopy {
  moved: string;
  movedMany: string;
  rolledBack: string;
  rolledBackMany: string;
  nearestCell: string;
  restoreFailed: string;
  gridFull: string;
  insideFailed: string;
  insideFull: string;
  retry: string;
}

export const TRASH_TOAST_COPY = defineCopy<TrashToastCopy>({
  moved: { ko: "'{이름}'을(를) 휴지통으로 옮겼어요", en: "Moved '{name}' to Trash" },
  movedMany: { ko: "'{이름}' 외 {n}개를 휴지통으로 옮겼어요", en: "Moved '{name}' and {n} more to Trash" },
  rolledBack: {
    ko: "'{이름}'을(를) 휴지통으로 옮기지 못했어요. 원래 자리로 돌아왔어요.",
    en: "Couldn't move '{name}' to Trash. It's back in place.",
  },
  rolledBackMany: {
    ko: "{n}개를 휴지통으로 옮기지 못했어요. 모두 원래 자리로 돌아왔어요.",
    en: "Couldn't move {n} items to Trash. They're back in place.",
  },
  nearestCell: {
    ko: "'{이름}'을(를) 복원했어요. 원래 칸이 차 있어 가장 가까운 빈 칸에 배치했어요.",
    en: "Restored '{name}'. Its old cell was taken, so it's in the nearest free one.",
  },
  restoreFailed: {
    ko: "'{이름}'을(를) 복원하지 못했어요. 아직 휴지통에 있어요.",
    en: "Couldn't restore '{name}'. It's still in Trash.",
  },
  gridFull: {
    ko: "'{이름}'을(를) 복원하지 못했어요. 그 자리에 빈 칸이 없어요.",
    en: "Couldn't restore '{name}'. There's no empty cell there.",
  },
  // The project is back already; only what is inside it is still in Trash (Phase 69).
  insideFailed: {
    ko: "'{이름}' 안의 항목을 복원하지 못했어요. 아직 휴지통에 있어요.",
    en: "Couldn't restore what's inside '{name}'. It's still in Trash.",
  },
  insideFull: {
    ko: "'{이름}' 안의 항목을 복원하지 못했어요. 안에 빈 칸이 없어요.",
    en: "Couldn't restore what's inside '{name}'. There's no empty cell in it.",
  },
  retry: { ko: "재시도", en: "Retry" },
});

/** The copy table's row of each key (`copy-table.test.ts`). */
export const TRASH_TOAST_ROWS: Record<string, keyof TrashToastCopy> = {
  "알림-2": "moved",
  "알림-3": "movedMany",
  "알림-9": "rolledBack",
  "알림-10": "rolledBackMany",
  "알림-11": "nearestCell",
  "휴지통-4": "restoreFailed",
  "휴지통-11": "gridFull",
  "휴지통-125": "insideFailed",
  "휴지통-126": "insideFull",
  "상태-2": "retry",
};

/** The toast rows of Move to Trash and its Undo in one language. */
export function trashToastRows(language: Language) {
  const copy = pickCopy(TRASH_TOAST_COPY, language);
  return {
    /** `inside`: the live items that went with a Node. */
    moved: {
      key: "trash-moved",
      tone: "success",
      glyph: "trash",
      single: (title: string, inside: number) =>
        inside > 0 ? fillName(copy.movedMany, title, { n: inside }) : fillName(copy.moved, title),
    },
    /** Its own key, so a Korean row never merges with today's English rolled-back rows. */
    rolledBack: {
      key: "rolled-back-trash",
      tone: "failure",
      single: (title: string) => fillName(copy.rolledBack, title),
      counted: (count: number) => fill(copy.rolledBackMany, { n: count }),
    },
    nearestCell: { key: "undo-nearest-cell", tone: "success", single: (title: string) => fillName(copy.nearestCell, title) },
    restoreFailed: { key: "undo-failed", tone: "failure", single: (title: string) => fillName(copy.restoreFailed, title) },
    gridFull: { key: "undo-grid-full", tone: "failure", single: (title: string) => fillName(copy.gridFull, title) },
    insideFailed: { key: "undo-inside-failed", tone: "failure", single: (title: string) => fillName(copy.insideFailed, title) },
    insideFull: { key: "undo-inside-full", tone: "failure", single: (title: string) => fillName(copy.insideFull, title) },
  } satisfies Record<string, ToastRow<never[]>>;
}

// What refuses a move on a Grid (Phase 67, Task 313): the card goes back, and nothing is asked.
interface MoveToastCopy {
  full: string;
  fullHome: string;
  itself: string;
  deep: string;
  tall: string;
}

export const MOVE_TOAST_COPY = defineCopy<MoveToastCopy>({
  full: { ko: "'{이름}'을(를) 옮기지 못했어요. '{곳}'에 빈 칸이 없어요.", en: "Couldn't move '{name}'. There are no empty cells in '{place}'." },
  fullHome: { ko: "'{이름}'을(를) 옮기지 못했어요. 홈에 빈 칸이 없어요.", en: "Couldn't move '{name}'. There are no empty cells in Home." },
  itself: { ko: "'{이름}'을(를) 옮기지 못했어요. 자기 안으로는 옮길 수 없어요.", en: "Couldn't move '{name}' into itself." },
  deep: { ko: "'{이름}'을(를) 옮기지 못했어요. 이미 가장 깊은 층이에요.", en: "Couldn't move '{name}'. Already at the deepest level." },
  /** A project in Trash or in the Archive counts, so it says only that something is inside. */
  tall: {
    ko: "'{이름}'을(를) 옮기지 못했어요. 하위 프로젝트가 있어 더 깊이 넣을 수 없어요.",
    en: "Couldn't move '{name}'. It has projects inside, so it can't go any deeper.",
  },
});

/** The copy table's row of each key (`copy-table.test.ts`). */
export const MOVE_TOAST_ROWS: Readonly<Record<string, keyof MoveToastCopy>> = {
  "알림-18": "full",
  "알림-29": "fullHome",
  "알림-19": "itself",
  "알림-20": "deep",
  "알림-21": "tall",
};

/** The toasts of a refused move in one language, by the reason (`dropAnswer`). `place`: the project's title, `null` for Home. */
export function moveToastRows(language: Language) {
  const copy = pickCopy(MOVE_TOAST_COPY, language);
  const row = (key: string, text: string, homeText = text) => ({
    key,
    tone: "failure" as const,
    single: (title: string, place: string | null) =>
      place === null ? fillName(homeText, title) : fillName(text, title, { 곳: place, place }),
  });
  return {
    full: row("move-full", copy.full, copy.fullHome),
    itself: row("move-into-itself", copy.itself),
    deep: row("move-too-deep", copy.deep),
    tall: row("move-too-tall", copy.tall),
  } satisfies Record<string, ToastRow<[string, string | null]>>;
}

// A step dropped on a day of the Calendar past its project's deadline too (Phase 75, Task 363): it goes back.
// A cleared date and its Undo (Task 365): a project and a task have a deadline, a step has a date.
interface CalendarToastCopy {
  stepPastProject: string;
  cleared: string;
  stepCleared: string;
  late: string;
  stepLate: string;
  notBack: string;
  stepNotBack: string;
}

export const CALENDAR_TOAST_COPY = defineCopy<CalendarToastCopy>({
  stepPastProject: {
    ko: "프로젝트 마감보다 늦어 '{이름}'의 날짜를 옮기지 못했어요",
    en: "Couldn't move the date of '{name}' past the project's due date",
  },
  cleared: { ko: "'{이름}'의 마감을 지웠어요", en: "Cleared the due date of '{name}'" },
  stepCleared: { ko: "'{이름}'의 날짜를 지웠어요", en: "Cleared the date of '{name}'" },
  late: {
    ko: "프로젝트 마감보다 늦어 '{이름}'의 마감을 되돌리지 못했어요",
    en: "Couldn't bring back the due date of '{name}', as it's past the project's due date",
  },
  stepLate: {
    ko: "할 일 마감보다 늦어 '{이름}'의 날짜를 되돌리지 못했어요",
    en: "Couldn't bring back the date of '{name}', as it's past the task's due date",
  },
  notBack: { ko: "'{이름}'의 마감을 되돌리지 못했어요", en: "Couldn't bring back the due date of '{name}'" },
  stepNotBack: { ko: "'{이름}'의 날짜를 되돌리지 못했어요", en: "Couldn't bring back the date of '{name}'" },
});

/** The copy table's row of each key (`copy-table.test.ts`). */
export const CALENDAR_TOAST_ROWS: Readonly<Record<string, keyof CalendarToastCopy>> = {
  "알림-36": "cleared",
  "알림-37": "stepCleared",
  "알림-38": "late",
  "알림-39": "stepLate",
  "알림-40": "notBack",
  "알림-41": "stepNotBack",
  "알림-42": "stepPastProject",
};

export function stepPastProjectRow(language: Language) {
  const { stepPastProject } = pickCopy(CALENDAR_TOAST_COPY, language);
  return { key: "step-past-project", tone: "failure", single: (title: string) => fillName(stepPastProject, title) } satisfies ToastRow<[string]>;
}

/** The toasts of a cleared date and of its Undo; each names its item and never merges. */
export function clearedDateRows(language: Language) {
  const copy = pickCopy(CALENDAR_TOAST_COPY, language);
  const row = (key: string, tone: ToastTone, text: string) => ({ key, tone, single: (title: string) => fillName(text, title) }) satisfies ToastRow<[string]>;
  return {
    item: { cleared: row("date-cleared", "success", copy.cleared), late: row("undo-date-late", "failure", copy.late), failed: row("undo-date-failed", "failure", copy.notBack) },
    step: { cleared: row("step-date-cleared", "success", copy.stepCleared), late: row("undo-step-date-late", "failure", copy.stepLate), failed: row("undo-step-date-failed", "failure", copy.stepNotBack) },
  };
}

// A Favorite whose write failed (Phase 70, Task 323), in the device language.
interface FavoriteToastCopy {
  notAdded: string;
  notRemoved: string;
  notMoved: string;
}

export const FAVORITE_TOAST_COPY = defineCopy<FavoriteToastCopy>({
  notAdded: { ko: "'{이름}'을(를) 즐겨찾기에 추가하지 못했어요.", en: "Couldn't add '{name}' to favorites." },
  notRemoved: { ko: "'{이름}'을(를) 즐겨찾기에서 제거하지 못했어요.", en: "Couldn't remove '{name}' from favorites." },
  notMoved: { ko: "즐겨찾기 순서를 바꾸지 못했어요.", en: "Couldn't change the order of your favorites." },
});

/** The copy table's row of each key (`copy-table.test.ts`). */
export const FAVORITE_TOAST_ROWS: Readonly<Record<string, keyof FavoriteToastCopy>> = {
  "알림-25": "notAdded",
  "알림-26": "notRemoved",
  "알림-27": "notMoved",
};

/** The toasts of a failed Favorite write in one language, by the kind of the failure. */
export function favoriteToastRows(language: Language) {
  const copy = pickCopy(FAVORITE_TOAST_COPY, language);
  const row = (key: string, text: string) => ({ key, tone: "failure" as const, single: (title: string) => fillName(text, title) });
  return {
    "favorite-add": row("favorite-not-added", copy.notAdded),
    "favorite-remove": row("favorite-not-removed", copy.notRemoved),
    "favorite-move": row("favorite-not-moved", copy.notMoved),
  } satisfies Record<string, ToastRow<[string]>>;
}

interface PromoteToastCopy {
  failed: string;
}

export const PROMOTE_TOAST_COPY = defineCopy<PromoteToastCopy>({
  failed: {
    ko: "'{이름}'을(를) 프로젝트로 올리지 못했어요.",
    en: "Couldn't turn '{name}' into a project.",
  },
});

export const PROMOTE_TOAST_ROWS: Readonly<Record<string, keyof PromoteToastCopy>> = { "알림-12": "failed" };

/** The toast of a promotion that failed, raised by an item's menu in the device language. */
export function promoteFailedRow(language: Language) {
  const { failed } = pickCopy(PROMOTE_TOAST_COPY, language);
  return { key: "promote-failed", tone: "failure", single: (title: string) => fillName(failed, title) } satisfies ToastRow<[string]>;
}

// What a create raises (Phase 61, Task 291; SPEC §Toasts, Create toasts), always in the device
// language and under its own keys, so no row merges with today's English ones.
export interface CreateToastCopy {
  created: string;
  createdIn: string;
  createdHome: string;
  movedTo: string;
  ideaAdded: string;
  viewIdea: string;
  failed: string;
  unsettled: string;
  taskLimit: string;
  projectLimit: string;
  stepLimit: string;
  pullNotSaved: string;
  offline: string;
}

export const CREATE_TOAST_COPY = defineCopy<CreateToastCopy>({
  created: { ko: "'{이름}'을(를) 만들었어요", en: "Created '{name}'" },
  createdIn: { ko: "'{이름}'을(를) '{이름}'에 만들었어요", en: "Created '{name}' in '{name}'" },
  createdHome: { ko: "'{이름}'을(를) 홈에 만들었어요", en: "Created '{name}' in Home" },
  movedTo: { ko: "'{이름}'을(를) '{이름}'(으)로 옮겼어요", en: "Moved '{name}' to '{name}'" },
  ideaAdded: { ko: "'{이름}'을(를) 아이디어에 적었어요", en: "Added '{name}' to Ideas" },
  viewIdea: { ko: "보기", en: "View" },
  failed: { ko: "'{이름}'을(를) 만들지 못했어요.", en: "Couldn't create '{name}'." },
  unsettled: { ko: "'{이름}'이(가) 저장됐는지 확인하지 못했어요.", en: "Couldn't confirm that '{name}' was saved." },
  taskLimit: {
    ko: "'{이름}'을(를) 만들지 못했어요. 할 일이 가득 찼으니 안 쓰는 것을 지우고 휴지통을 비워 주세요.",
    en: "Couldn't create '{name}'. You're out of room for tasks. Delete some and empty the Trash.",
  },
  projectLimit: {
    ko: "'{이름}'을(를) 만들지 못했어요. 프로젝트가 가득 찼으니 안 쓰는 것을 지우고 휴지통을 비워 주세요.",
    en: "Couldn't create '{name}'. You're out of room for projects. Delete some and empty the Trash.",
  },
  stepLimit: {
    ko: "'{이름}'을(를) 만들지 못했어요. 단계가 가득 찼으니 안 쓰는 것을 지우고 휴지통을 비워 주세요.",
    en: "Couldn't create '{name}'. You're out of room for steps. Delete some and empty the Trash.",
  },
  pullNotSaved: {
    ko: "'{이름}' 마감일과 함께 조정한 날짜는 저장하지 못했어요. 안에 있는 항목의 날짜를 확인해 주세요.",
    en: "Couldn't save the dates adjusted with the due date of '{name}'. Check the dates inside it.",
  },
  offline: {
    ko: "네트워크가 연결되어 있지 않아 내용을 저장할 수 없어요",
    en: "You're offline, so your changes can't be saved",
  },
});

/** The copy table's row of each key (`copy-table.test.ts`). */
export const CREATE_TOAST_ROWS: Readonly<Record<string, keyof CreateToastCopy>> = {
  "알림-6": "created",
  "알림-7": "createdIn",
  "알림-28": "createdHome",
  "알림-17": "movedTo",
  "런처-8": "ideaAdded",
  "런처-9": "viewIdea",
  "알림-13": "failed",
  "알림-16": "unsettled",
  "상태-42": "taskLimit",
  "알림-15": "projectLimit",
  "알림-22": "stepLimit",
  "알림-24": "pullNotSaved",
  "상태-41": "offline",
};

/** The toast rows of a create in one language. */
export function createToastRows(language: Language) {
  const copy = pickCopy(CREATE_TOAST_COPY, language);
  return {
    /** The item is in the Grid on screen: a repeat shows the newest name. */
    created: { key: "created", tone: "success", single: (title: string) => fillName(copy.created, title) },
    /** `place`: the title of the Node whose Grid holds it, `null` for Home. */
    createdIn: {
      key: "created-in",
      tone: "success",
      single: (title: string, place: string | null) =>
        place === null ? fillName(copy.createdHome, title) : fill(settleParticle(copy.createdIn, title), { 이름: [title, place], name: [title, place] }),
    },
    /** A task that its edit window moved. */
    movedTo: {
      key: "moved-to",
      tone: "success",
      single: (title: string, place: string) =>
        fill(settlePlaceParticle(settleParticle(copy.movedTo, title), place), { 이름: [title, place], name: [title, place] }),
    },
    ideaAdded: { key: "idea-added", tone: "success", single: (title: string) => fillName(copy.ideaAdded, title) },
    failed: { key: "create-failed", tone: "failure", single: (title: string) => fillName(copy.failed, title) },
    /** Neither the answer nor the read after it came: the item may be there. */
    unsettled: { key: "create-unsettled", tone: "warning", single: (title: string) => fillName(copy.unsettled, title) },
    accountLimit: {
      key: "create-limit",
      tone: "failure",
      // No number: the limits are far off and nobody plans by them; what helps is how to make room. Trash counts.
      single: (title: string, kind: "node" | "bit" | "step") =>
        fillName({ node: copy.projectLimit, bit: copy.taskLimit, step: copy.stepLimit }[kind], title),
    },
    /** A deadline that pulled others along failed after a newer one had taken its place. */
    pullNotSaved: { key: "pull-not-saved", tone: "failure", single: (title: string) => fillName(copy.pullNotSaved, title) },
    offline: { key: "create-offline", tone: "warning", glyph: "wifi-off", single: () => copy.offline },
  } satisfies Record<string, ToastRow<never[]>>;
}
