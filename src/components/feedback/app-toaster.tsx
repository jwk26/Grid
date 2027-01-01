"use client";

import { DismissableLayer } from "radix-ui/internal";
import { useEffect, type CSSProperties } from "react";
import { Toaster } from "sonner";
import { useToastAnchor } from "@/hooks/use-toast-anchor";
import { useToastPlace } from "@/hooks/use-theme-setting";
import { MAX_LIVE_TOASTS, setToastPaused } from "@/lib/feedback/toast";
import { isInToastStack, TOAST_STACK_SELECTOR } from "@/lib/feedback/toast-stack";
import { cn } from "@/lib/utils";

const TOAST_GAP = 8;

// The toast helper owns the time and pauses it while the pointer is over the stack or focus is
// inside it (feedback F14). Document listeners keep sonner's own markup untouched.
function useStackPauseReports() {
  useEffect(() => {
    // After a tap the browser leaves `:hover` on what was tapped, so only a mouse's is read: a finger
    // sends its own `pointerout` when it is lifted.
    let isMouse = true;
    const notePointer = (event: PointerEvent) => {
      isMouse = event.pointerType === "mouse";
    };
    // A toast removed under the pointer or the focus often sends no `pointerout` or `focusout`,
    // so an event outside the stack, or a removal from it, checks where both really are.
    const recheck = () => {
      const stack = document.querySelector(TOAST_STACK_SELECTOR);
      if (isMouse) setToastPaused("pointer", stack?.matches(":hover") ?? false);
      setToastPaused("focus", isInToastStack(document.activeElement));
    };
    const pointerOver = (event: PointerEvent) => {
      notePointer(event);
      if (isInToastStack(event.target)) setToastPaused("pointer", true);
      else setToastPaused("pointer", false);
    };
    const pointerOut = (event: PointerEvent) => {
      if (isInToastStack(event.target) && !isInToastStack(event.relatedTarget)) setToastPaused("pointer", false);
    };
    const focusIn = (event: FocusEvent) => {
      setToastPaused("focus", isInToastStack(event.target));
    };
    const focusOut = (event: FocusEvent) => {
      if (isInToastStack(event.target) && !isInToastStack(event.relatedTarget)) setToastPaused("focus", false);
    };
    // A press outside lets focus leave a toast first, or sonner would take it back from what was
    // pressed. A menu trigger prevents its `pointerdown`, so no `mousedown` follows. A touch waits for
    // its `mousedown`, since it may still become a scroll, so a menu opened by touch is not covered.
    const releaseOutside = (event: PointerEvent | MouseEvent) => {
      if (isInToastStack(event.target) || ("pointerType" in event && event.pointerType === "touch")) return;
      const focused = document.activeElement;
      if (isInToastStack(focused) && focused instanceof HTMLElement) focused.blur();
    };
    // A pointer press takes no focus, so the user stays where they were typing, and focus alone never
    // keeps every toast's time standing still after the pointer has left. The press then no longer
    // clears a text selection either, and sonner does not swipe while there is one.
    const mouseDown = (event: MouseEvent) => {
      if (isInToastStack(event.target)) {
        event.preventDefault();
        if (!document.activeElement?.matches("input, textarea, [contenteditable]")) window.getSelection()?.removeAllRanges();
      } else releaseOutside(event);
    };
    const observer = new MutationObserver((records) => {
      if (records.some((record) => record.removedNodes.length > 0)) recheck();
    });
    observer.observe(document.body, { childList: true, subtree: true });
    document.addEventListener("pointerover", pointerOver);
    document.addEventListener("pointerout", pointerOut);
    document.addEventListener("pointerdown", releaseOutside, true);
    document.addEventListener("mousedown", mouseDown, true);
    document.addEventListener("focusin", focusIn);
    document.addEventListener("focusout", focusOut);
    return () => {
      observer.disconnect();
      document.removeEventListener("pointerover", pointerOver);
      document.removeEventListener("pointerout", pointerOut);
      document.removeEventListener("pointerdown", releaseOutside, true);
      document.removeEventListener("mousedown", mouseDown, true);
      document.removeEventListener("focusin", focusIn);
      document.removeEventListener("focusout", focusOut);
      setToastPaused("pointer", false);
      setToastPaused("focus", false);
    };
  }, []);
}

// sonner sizes its stack list by `--width` (356px); the toast part may grow to `--toast-max-width`.
const STACK_STYLE = { "--width": "var(--toast-max-width)" } as CSSProperties;

/**
 * The app's one Toaster (feedback F12, F15), at the theme's "Toast place": top-left of the work area. Every toast is the toast
 * part (`toast-part.tsx`, look in parts.css), raised by the toast helper; sonner keeps the stack.
 * The stack rules (`toast-stack`, the drag translucency) are in globals.css.
 */
export function AppToaster() {
  const { offset, dragActive } = useToastAnchor();
  const place = useToastPlace();
  useStackPauseReports();

  // The stack is above every open window and menu, and its toasts can still be pressed there. As a
  // branch it counts as inside each Radix layer, so a press on it closes none (Radix's own toast does
  // the same).
  return (
    <DismissableLayer.Branch asChild>
      <Toaster
        className={cn("toast-stack", dragActive && "toast-stack-dragging")}
        // Never folded: a toast behind another has a name to read or a button to press too.
        expand
        gap={TOAST_GAP}
        mobileOffset={offset}
        offset={offset}
        position={place}
        style={STACK_STYLE}
        visibleToasts={MAX_LIVE_TOASTS}
      />
    </DismissableLayer.Branch>
  );
}
