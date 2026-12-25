"use client";

import { useEffect, useEffectEvent, useRef, useState, type RefObject } from "react";
import { isWindowFocusWanted } from "@/lib/bit-window-focus";
import { isFocusFree, isGridEntryWanted } from "@/lib/grid-stop";
import { registerOpenWindow, type GiveFocusBack } from "@/lib/open-window";
import { useTriageStore } from "@/stores/triage-store";

/** What the toast's action opened may still be on its way, and takes the focus as it comes. */
const TAKEN_MS = 100;
const isFocusWanted = () => isGridEntryWanted() || isWindowFocusWanted() || useTriageStore.getState().ideaRequest !== null;

/** Drawn outside the window, and gone with it. */
const OWN_LAYERS = '[data-slot="alert-dialog-content"], [data-slot="popover-content"]';

type LeaveWindowOptions = {
  isOpen: boolean;
  windowRef: RefObject<HTMLElement | null>;
  /** Whether something that nothing saves would be lost; read as the way out is pressed. */
  hasToLose: () => boolean;
  close: () => void;
  /** Gives the focus to what had it before the window. */
  giveBack: () => void;
  /** A toast's action asks to leave: another question of the window goes first. */
  onAsked?: () => void;
  /** Once it has closed, the focus given back. */
  onClosed?: () => void;
};

/**
 * The ways out of a window that can hold text (SPEC §Create and edit windows, Closing; §Quick Capture, "The idea
 * window"): each asks before the text is lost, a toast's 열기 or 보기 too, which then goes or stays.
 */
export function useLeaveWindow({ isOpen, windowRef, hasToLose, close, giveBack, onAsked, onClosed }: LeaveWindowOptions) {
  const [isAsking, setAsking] = useState(false);
  /** A toast's action that waits for the window to be left. */
  const waiting = useRef<((left: GiveFocusBack | null) => void) | null>(null);

  function answerWaiting(left: GiveFocusBack | null) {
    waiting.current?.(left);
    waiting.current = null;
  }
  function leave() {
    if (hasToLose()) setAsking(true);
    else close();
  }

  // Closed: Radix no longer holds the focus, since its effects end before this one runs. The window only fades
  // out, so the focus leaves it now, and what a toast opens can take it.
  const finish = useEffectEvent(() => {
    const focused = document.activeElement;
    if (focused instanceof HTMLElement && (focused.closest(OWN_LAYERS) || windowRef.current?.contains(focused))) focused.blur();
    if (waiting.current) answerWaiting(() => setTimeout(() => isFocusFree() && !isFocusWanted() && giveBack(), TAKEN_MS));
    else if (isFocusFree()) giveBack();
    onClosed?.();
  });
  const wasOpen = useRef(false);
  useEffect(() => {
    if (wasOpen.current && !isOpen) finish();
    wasOpen.current = isOpen;
  }, [isOpen]);

  const askToLeave = useEffectEvent(() => {
    // The newest press is the one that goes on.
    answerWaiting(null);
    return new Promise<GiveFocusBack | null>((resolve) => {
      waiting.current = resolve;
      onAsked?.();
      leave();
    });
  });
  useEffect(() => (isOpen ? registerOpenWindow(() => askToLeave()) : undefined), [isOpen]);

  return {
    /** The question before text is lost is open. */
    isAsking: isOpen && isAsking,
    leave,
    stay: () => {
      setAsking(false);
      answerWaiting(null);
    },
    discard: () => {
      setAsking(false);
      close();
    },
  };
}
