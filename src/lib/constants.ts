// The product name in tab titles (SPEC §Feedback copy); Task 239 renames it to "grid".
export const APP_NAME = "Grid";

// Grid dimensions
export const GRID_COLS = 18;
export const GRID_ROWS = 9;

// Narrowest supported window, in CSS pixels (SPEC §Responsive; below it the narrow-window notice covers the app)
export const MIN_WINDOW_WIDTH = 1024;

// Aging thresholds (days since mtime)
// 0-6 fresh, 7-13 stagnant, 14+ neglected (P1-1 rule d)
export const AGING_FRESH_DAYS = 6;
export const AGING_STAGNANT_DAYS = 13;

// Urgency thresholds (days until deadline)
export const URGENCY_LEVEL_1_DAYS = 3;
export const URGENCY_LEVEL_2_DAYS = 2;
export const URGENCY_LEVEL_3_DAYS = 1;
// The two levels, in local calendar days from today (SCHEMA Key Queries, Deadline urgency): 7 to 4 near,
// 3 to 0 soon. A deadline further away than the first has no level, and its mark is its date.
export const URGENCY_NEAR_DAYS = 7;
export const URGENCY_SOON_DAYS = 3;

// Trash retention
export const TRASH_RETENTION_DAYS = 30;

// Inbox badge thresholds
export const INBOX_BADGE_WARM_THRESHOLD = 8;
export const INBOX_BADGE_HIGH_THRESHOLD = 15;

// Display delay (feedback F02): a pending or reconciling presentation shows only
// after this long. It postpones presentation and never decides success.
export const DISPLAY_DELAY_MS = 300;

// Breadcrumb reveal (feedback F22, F23; SPEC §Breadcrumb reveal and Home button)
export const BREADCRUMB_HIDE_DELAY_MS = 1000;
export const BREADCRUMB_ENTRY_REVEAL_MS = 3000;

// Account snapshot writes (SPEC Write feel, Architecture Decision 19)
export const REQUEST_TIMEOUT_MS = 15000;
// The backup function's `Back Up Now` wait: its 150 s wall clock plus 10 s, because a shorter wait
// would call a slow success unknown (SPEC §Account backup, Request timeouts). On a paid plan this,
// the wall clock and BACKUP_INTERRUPTED_MS change together (SCHEMA §Account backup, B6).
export const EDGE_REQUEST_TIMEOUT_MS = 160000;
// A run started longer ago than this with no result counts as `interrupted`; equal to the SQL's
// threshold (`backup_read_status`: 300000 ms). The client never compares it with its own clock.
export const BACKUP_INTERRUPTED_MS = 300000;
// A last successful check older than this is stale (the yellow dot and line).
export const BACKUP_STALE_MS = 7 * 24 * 60 * 60 * 1000;
export const CONNECTION_PROBE_INTERVAL_MS = 30000;
// Requests in a row that got no answer before the connection counts as offline (SPEC Connection states)
export const OFFLINE_AFTER_FAILURES = 3;

// The Node title limit (the column check and `nodeSchema`); a Bit with a longer title cannot be promoted.
export const NODE_TITLE_MAX_LENGTH = 100;
// The Bit title limit, a Scratch's too (`bitSchema`).
export const BIT_TITLE_MAX_LENGTH = 200;
