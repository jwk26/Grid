"use client";

import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import { RedrawnScreen, useScreenCopy } from "@/components/layout/redrawn-screen";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { dropKeyRepeats } from "@/components/ui/menu-part";
import { withBold } from "@/components/ui/with-bold";
import { GRID_BOLD, GRID_COPY } from "@/lib/copy/grid";
import { isDeepestNoticeSeen, markDeepestNoticeSeen } from "@/lib/deepest-notice-mark";
import { isDialogLayerOpen, isDragActive } from "@/lib/dialog-layer";
import { isFocusFree, returnFocus } from "@/lib/grid-stop";
import { useQuickAddStore } from "@/stores/quick-add-store";
import { useQuickCaptureStore } from "@/stores/quick-capture-store";
import { useToastAnchorStore } from "@/stores/toast-anchor-store";

/** A layer that only fades out too: it gives the focus back at its end. Not the development panel, which is always there. */
const LAYER = '[role="dialog"], [role="alertdialog"], [role="menu"], [data-inert-exempt]:not([data-state-switch])';

const isClear = () =>
  !isDialogLayerOpen() && document.querySelector(LAYER) === null && !isDragActive() && useQuickAddStore.getState().open === null;

/**
 * Said once per device, over the first Grid of a level 2 Node (SPEC §Deepest-level notice). `nodeId`: that Node,
 * or `null` on any other page. It waits until nothing else is open. `recheckKey` changes with what no
 * element in the page shows, such as `?bit=`.
 */
export function DeepestNotice({ nodeId, recheckKey }: { nodeId: string | null; recheckKey: unknown }) {
  const [shownOn, setShownOn] = useState<string | null>(null);
  const isOpen = shownOn !== null && shownOn === nodeId;

  useEffect(() => {
    if (nodeId === null || isOpen || isDeepestNoticeSeen()) return;
    const until = new AbortController();
    let look: ReturnType<typeof setTimeout> | undefined;
    // Looked at again a moment later: a menu's row opens its window once the menu has gone.
    const tryOpen = () => {
      if (until.signal.aborted || !isClear()) return;
      clearTimeout(look);
      look = setTimeout(() => {
        if (until.signal.aborted || !isClear()) return;
        until.abort();
        // Another tab may have shown it meanwhile.
        if (!isDeepestNoticeSeen()) setShownOn(nodeId);
      });
    };
    const observer = new MutationObserver(tryOpen);
    observer.observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ["data-state", "role"] });
    const stores = [useQuickAddStore.subscribe(tryOpen), useQuickCaptureStore.subscribe(tryOpen), useToastAnchorStore.subscribe(tryOpen)];
    until.signal.addEventListener("abort", () => {
      observer.disconnect();
      for (const stop of stores) stop();
    });
    // After the Grid under it is drawn and has its focus.
    const first = setTimeout(tryOpen);
    return () => {
      clearTimeout(first);
      clearTimeout(look);
      until.abort();
    };
  }, [nodeId, isOpen, recheckKey]);

  // Closed in any way, by leaving the page too, it was seen.
  useEffect(() => {
    if (!isOpen) return;
    return () => {
      markDeepestNoticeSeen();
      setShownOn(null);
    };
  }, [isOpen]);

  return (
    <AlertDialog open={isOpen} onOpenChange={(next) => !next && setShownOn(null)}>
      <AlertDialogContent
        className="gap-5"
        data-width="grid"
        onCloseAutoFocus={(event) => {
          event.preventDefault();
          if (nodeId !== null && isFocusFree()) returnFocus(null);
        }}
        onEscapeKeyDown={(event) => {
          // Held since before it opened, the key closed what was here, and nobody has read this.
          if (event.repeat) event.preventDefault();
        }}
        onKeyDown={dropAnswerRepeats}
        overlayClassName="[backdrop-filter:blur(var(--notice-veil-blur))]"
        tone="note"
      >
        <RedrawnScreen>
          <Notice />
        </RedrawnScreen>
      </AlertDialogContent>
    </AlertDialog>
  );
}

const isAnswer = (key: string) => key === "Enter" || key === " " || key === "Escape";

function dropAnswerRepeats(event: KeyboardEvent) {
  if (event.repeat && isAnswer(event.key)) return event.preventDefault();
  dropKeyRepeats(event, isAnswer);
}

function Notice() {
  const copy = useScreenCopy(GRID_COPY);
  const bold = useScreenCopy(GRID_BOLD);
  // The one button takes the focus, as nothing here is cancelled.
  const button = useRef<HTMLButtonElement>(null);
  useEffect(() => button.current?.focus({ preventScroll: true }), []);
  return (
    <>
      <AlertDialogHeader>
        <AlertDialogTitle>{copy.deepestTitle}</AlertDialogTitle>
        <AlertDialogDescription>{withBold(copy.deepestBody, bold.deepestBody)}</AlertDialogDescription>
      </AlertDialogHeader>
      <AlertDialogFooter>
        <AlertDialogAction ref={button}>{copy.ok}</AlertDialogAction>
      </AlertDialogFooter>
    </>
  );
}
