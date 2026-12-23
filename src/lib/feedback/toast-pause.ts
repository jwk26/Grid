import { useSyncExternalStore } from "react";

// Whether the toasts' time stands still (SPEC §Toasts, Timing): while the pointer is over the stack,
// while focus is inside it, and while the tab is hidden. A module of its own, since both the toast
// helper (the clock) and the toast part (the line timer) read it and the helper renders the part.

export type ToastPauseReason = "pointer" | "focus";

const pausedBy = new Set<ToastPauseReason>();
const listeners = new Set<() => void>();
let listening = false;

export const isToastPaused = () => pausedBy.size > 0 || (typeof document !== "undefined" && document.hidden);

function notify() {
  for (const listener of listeners) listener();
}

export function subscribeToastPause(listener: () => void): () => void {
  if (!listening && typeof document !== "undefined") {
    listening = true;
    document.addEventListener("visibilitychange", notify);
  }
  listeners.add(listener);
  return () => listeners.delete(listener);
}

/** The Toaster reports the pointer over the stack and focus inside it. */
export function setToastPaused(reason: ToastPauseReason, paused: boolean) {
  if (paused) pausedBy.add(reason);
  else pausedBy.delete(reason);
  notify();
}

export function useToastPaused(): boolean {
  return useSyncExternalStore(subscribeToastPause, isToastPaused, () => false);
}

/** Whether focus is inside the stack, as the Toaster last reported it. */
export function useToastFocusInside(): boolean {
  return useSyncExternalStore(subscribeToastPause, () => pausedBy.has("focus"), () => false);
}

/** Forgets every pause (tests). */
export function resetToastPause() {
  pausedBy.clear();
  notify();
}
