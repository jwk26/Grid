import { toast } from "sonner";
import { ToastPart } from "@/components/feedback/toast-part";
import type { ToastRow } from "@/lib/copy/feedback";
import { isToastPaused, resetToastPause, subscribeToastPause } from "@/lib/feedback/toast-pause";
import type { Language } from "@/lib/locale/language";

export { setToastPaused, type ToastPauseReason } from "@/lib/feedback/toast-pause";

// The one toast helper (SPEC §Toasts, feedback F13, F14, F16). It owns kinds, bursts and time;
// sonner only draws. Sonner pauses on stack hover and a hidden tab but not on focus, and an
// update with the same id resumes the remaining time instead of restarting it, so every toast
// goes to sonner with `duration: Infinity` and the helper dismisses it by id. From Task 282 every
// toast is the toast part (`toast-part.tsx`) raised through `toast.custom()`, since sonner passes no
// `data-*` to its own toast; sonner keeps only the stack.
//
// From Phase 60 (Task 285) a toast may carry an action (Undo, Retry). It never merges, so each has
// its own key, and that key is the id its caller follows: it stays the same when the toast switches
// to Undoing, is replaced, or was pushed out and has to be raised again.

const SUCCESS_MS = 4000;
const LONG_MS = 6000;
const durationOf = (tone: ToastRow["tone"]) => (tone === "success" ? SUCCESS_MS : LONG_MS);
/** Also the Toaster's `visibleToasts`. */
export const MAX_LIVE_TOASTS = 3;

export type ToastAction = { label: string; onPress: () => void };

/** What an action toast shows. Without `action` it only informs: a close, no line timer. */
export type ActionToast<Args extends unknown[]> = {
  language: Language;
  row: ToastRow<Args>;
  args: Args;
  action?: ToastAction;
  /** The line timer: only where something can no longer be done when the time runs out. */
  hasTimer?: boolean;
};

type Content = Pick<ToastRow, "tone" | "glyph"> & {
  text: string;
  /** The caller's screen language; a merged update keeps the language the toast was raised in. */
  language: Language;
  action?: ToastAction;
  hasTimer?: boolean;
};

type Entry = {
  /** sonner's id. A toast raised again takes a new one: sonner drops an update to one that is leaving. */
  sonnerId: string;
  count: number;
  /** Goes up each time the clock starts over; the line timer restarts with it. */
  run: number;
  duration: number;
  remaining: number;
  startedAt: number | null;
  timer: ReturnType<typeof setTimeout> | null;
  /** Undoing: the clock stands still until the caller closes or replaces the toast. */
  held: boolean;
  content: Content;
  /** The part on screen. */
  element: HTMLElement | null;
};

// Insertion order is age order, so the first entry is the oldest.
const live = new Map<string, Entry>();
let sequence = 0;
let listening = false;

function stop(entry: Entry) {
  if (entry.timer !== null) clearTimeout(entry.timer);
  if (entry.startedAt !== null) entry.remaining -= Date.now() - entry.startedAt;
  entry.timer = null;
  entry.startedAt = null;
}

const timeLeft = (entry: Entry) =>
  Math.max(entry.remaining - (entry.startedAt === null ? 0 : Date.now() - entry.startedAt), 0);

function start(key: string, entry: Entry) {
  if (entry.held || isToastPaused()) return;
  entry.startedAt = Date.now();
  entry.timer = setTimeout(() => close(key), Math.max(entry.remaining, 0));
}

// sonner gives focus back to where it was only on a blur. A focused toast that just goes leaves that
// record behind, and the last toast to go would pull focus out of whatever the user is in by then.
function releaseFocus({ element }: Entry) {
  const focused = document.activeElement;
  if (focused instanceof HTMLElement && element?.closest("[data-sonner-toast]")?.contains(focused)) focused.blur();
}

// Removes the entry first, so the dismiss callbacks sonner raises find nothing left to remove.
function close(key: string) {
  const entry = live.get(key);
  if (!entry) return;
  releaseFocus(entry);
  stop(entry);
  live.delete(key);
  toast.dismiss(entry.sonnerId);
}

function syncPause() {
  for (const [key, entry] of live) {
    if (isToastPaused()) stop(entry);
    else if (entry.timer === null) start(key, entry);
  }
}

function listen() {
  if (listening || typeof document === "undefined") return;
  listening = true;
  subscribeToastPause(syncPause);
}

/**
 * Shows one toast of a copy row. A repeat of its key while visible updates that toast. Raised
 * outside rendering, a toast takes its language from its caller: `showToast` speaks English, as
 * today's screens do (SPEC Copy and Localization "Resources"); a redrawn screen calls `showToastIn`
 * with its screen language.
 */
export function showToast<Args extends unknown[]>(row: ToastRow<Args>, ...args: Args) {
  raise(null, row, args);
}

/** `showToast` in the caller's screen language (`useScreenLanguage`). */
export function showToastIn<Args extends unknown[]>(language: Language, row: ToastRow<Args>, ...args: Args) {
  raise(language, row, args);
}

function raise<Args extends unknown[]>(language: Language | null, row: ToastRow<Args>, args: Args) {
  const current = live.get(row.key);
  const count = (current?.count ?? 0) + 1;
  put(row.key, durationOf(row.tone), count, {
    tone: row.tone,
    glyph: row.glyph,
    text: count > 1 && row.counted ? row.counted(count) : row.single(...args),
    language: current?.content.language ?? language ?? "en",
  });
}

/**
 * A toast that names what the user would lose from sight, such as a title that was not made: each sentence has
 * its own, so one never hides another's name. The same sentence again renews its toast.
 */
export function showNamedToast<Args extends unknown[]>(language: Language, row: ToastRow<Args>, ...args: Args) {
  const text = row.single(...args);
  const key = `${row.key}:${text}`;
  // Renewed it is the newest again, not the next to be pushed out.
  const current = live.get(key);
  if (current && live.delete(key)) live.set(key, current);
  put(key, durationOf(row.tone), 1, { tone: row.tone, glyph: row.glyph, text, language });
}

/**
 * Shows a toast with an action for 6 seconds, with the line timer unless told not to. It never merges. The returned id
 * is valid for `setToastUndoing`, `replaceToast` and `closeToast` through all of its changes.
 */
export function showActionToast<Args extends unknown[]>(content: ActionToast<Args>): string {
  const id = `action-${(sequence += 1)}`;
  replaceToast(id, content);
  return id;
}

/** Shows other content in the toast and starts its time over; raises it again if it was pushed out. */
export function replaceToast<Args extends unknown[]>(
  id: string,
  { language, row, args, action, hasTimer = action !== undefined }: ActionToast<Args>,
) {
  put(id, action ? LONG_MS : durationOf(row.tone), 1, { tone: row.tone, glyph: row.glyph, text: row.single(...args), language, action, hasTimer });
}

/** Switches the toast to "Undoing…", which stays until the caller closes or replaces it. */
export function setToastUndoing(id: string) {
  const entry = live.get(id);
  if (!entry) return;
  stop(entry);
  entry.held = true;
  draw(id, entry);
}

export function closeToast(id: string) {
  close(id);
}

/** Closes every toast: the account they speak of was left, or is read again from the start. */
export function closeAllToasts() {
  for (const key of [...live.keys()]) close(key);
}

// Puts content into a key's toast and starts its clock over, raising the toast if it is not live.
function put(key: string, duration: number, count: number, content: Content) {
  listen();
  let entry = live.get(key);
  if (entry) {
    stop(entry);
    Object.assign(entry, { count, duration, remaining: duration, held: false, content, run: entry.run + 1 });
  } else {
    while (live.size >= MAX_LIVE_TOASTS) close(live.keys().next().value as string);
    entry = {
      sonnerId: `toast-${(sequence += 1)}`,
      count,
      run: 0,
      duration,
      remaining: duration,
      startedAt: null,
      timer: null,
      held: false,
      content,
      element: null,
    };
    live.set(key, entry);
  }
  draw(key, entry);
  start(key, entry);
}

function draw(key: string, entry: Entry) {
  const { sonnerId, run, duration, held } = entry;
  const { tone, glyph, text, language, action, hasTimer } = entry.content;
  // The key may already show a newer toast; only the one that left is forgotten.
  const isCurrent = () => live.get(key)?.sonnerId === sonnerId;
  const onGone = () => {
    if (!isCurrent()) return;
    releaseFocus(entry);
    stop(entry);
    live.delete(key);
  };
  const onClose = () => {
    if (isCurrent()) close(key);
    else toast.dismiss(sonnerId);
  };
  const remaining = () => timeLeft(entry);
  // sonner keeps a leaving toast on screen for a moment, and a second press can beat the redraw.
  let pressed = false;
  const onPress = () => {
    if (pressed || !isCurrent() || entry.run !== run) return;
    pressed = true;
    action?.onPress();
  };
  toast.custom(
    () => (
      <ToastPart
        action={action && !held ? { label: action.label, onPress } : undefined}
        glyph={glyph}
        language={language}
        onClose={onClose}
        ref={(element) => {
          entry.element = element;
        }}
        text={text}
        timer={hasTimer && !held ? { duration, run, remaining } : undefined}
        tone={tone}
        undoing={held}
      />
    ),
    { id: sonnerId, duration: Infinity, unstyled: true, dismissible: !held, onDismiss: onGone, onAutoClose: onGone },
  );
}

/** Forgets every toast and pause (tests). */
export function resetToasts() {
  for (const entry of live.values()) stop(entry);
  live.clear();
  resetToastPause();
}
