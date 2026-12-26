"use client";

import { useDndContext } from "@dnd-kit/core";
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type FocusEvent,
  type PointerEvent,
} from "react";
import { isDialogLayerOpen } from "@/lib/dialog-layer";
import { cn } from "@/lib/utils";
import { useQuickAddStore } from "@/stores/quick-add-store";
import { useQuickCaptureStore } from "@/stores/quick-capture-store";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";

type OpenTooltip = "title" | "undo" | null;

/** Closes the title that is open. One on the page at a time: the focus and the pointer can be on two cards. */
let closeOpenTitle: (() => void) | null = null;
/** Opens the title of the card that has the focus again, once the pointer has left another's. */
let reopenFocusedTitle: (() => void) | null = null;

// A finger leaves the focus behind on a card, and its title would stay open there; so does typing on a touch
// screen. Only a key that moves the focus says that a keyboard is used.
let lastInputWasTouch = false;
if (typeof document !== "undefined") {
  document.addEventListener("pointerdown", (event) => (lastInputWasTouch = event.pointerType === "touch"), true);
  document.addEventListener("keydown", (event) => /^(Arrow|Tab)/.test(event.key) && (lastInputWasTouch = false), true);
}

// Sub-pixel overflow guard: a text Range reports the untruncated width.
const SUBPIXEL_TOLERANCE = 0.1;

export function isTitleTruncated(element: HTMLElement): boolean {
  if (element.scrollWidth > element.clientWidth) return true;
  if (typeof document.createRange !== "function") return false;
  const range = document.createRange();
  range.selectNodeContents(element);
  if (typeof range.getBoundingClientRect !== "function") return false;
  return range.getBoundingClientRect().width > element.getBoundingClientRect().width + SUBPIXEL_TOLERANCE;
}

/** Whether the `…` of the title's card stands over the end of the text, now or once it shows. */
function isTitleCovered(element: HTMLElement): boolean {
  const more = element.closest("[data-item-shell]")?.querySelector(':scope > [data-part="more"]');
  if (!more || typeof document.createRange !== "function") return false;
  const range = document.createRange();
  range.selectNodeContents(element);
  if (typeof range.getBoundingClientRect !== "function") return false;
  const [text, corner] = [range.getBoundingClientRect(), more.getBoundingClientRect()];
  return text.right > corner.left && text.bottom > corner.top && text.top < corner.bottom;
}

function matchesFocusVisible(element: HTMLElement): boolean {
  try {
    return element.matches(":focus-visible");
  } catch {
    return false;
  }
}

/**
 * Card-local state of the tooltip that shows a cut title whole, on a Grid and in the Ideas page's maps, and
 * there shared with the Undo tooltip, so the two are never shown at once (Task 179A). On a Grid the element
 * around the card has the focus, so the host gives it `onCardFocus` and `onCardBlur`.
 *
 * `byCard`: the `…` of a task's card comes up over the end of the title, under the pointer that called it, so
 * the title itself hears neither enter nor leave there. The card's shell tells where the pointer is instead
 * (`onCardPoint`, `onCardPress`), and the title's own box decides.
 *
 * `inWindow`: the title of the task window, which is itself the open layer. It has several lines, so it is cut in
 * its height.
 */
export function useCardTooltips({ byCard = false, inWindow = false }: { byCard?: boolean; inWindow?: boolean } = {}) {
  const [open, setOpen] = useState<OpenTooltip>(null);
  const titleRef = useRef<HTMLParagraphElement & HTMLSpanElement>(null);
  const quietRef = useRef(false);
  // Esc keeps the title tooltip closed until focus leaves the card or the pointer leaves the title.
  const dismissedRef = useRef(false);

  // A focus-opened title stays until Esc or blur: Radix closes it on any ancestor scroll,
  // which keyboard focus itself triggers when it scrolls the card into view.
  const openedByFocusRef = useRef(false);

  const close = useCallback((which: Exclude<OpenTooltip, null>) => {
    setOpen((current) => (current === which ? null : current));
  }, []);

  const closeForAnother = useCallback(() => {
    openedByFocusRef.current = false;
    close("title");
  }, [close]);

  const openTitle = useCallback((byFocus: boolean) => {
    const title = titleRef.current;
    if (
      title === null ||
      quietRef.current ||
      dismissedRef.current ||
      // Behind a menu or a window nothing opens, though the focus or the pointer passes there.
      (!inWindow && isDialogLayerOpen()) ||
      !(isTitleTruncated(title) || (inWindow ? title.scrollHeight > title.clientHeight + 1 : isTitleCovered(title)))
    ) {
      return;
    }
    if (closeOpenTitle !== closeForAnother) closeOpenTitle?.();
    closeOpenTitle = closeForAnother;
    openedByFocusRef.current = byFocus;
    setOpen("title");
  }, [closeForAnother, inWindow]);

  const isPointedRef = useRef(false);

  const onTitleOpenChange = useCallback((next: boolean) => {
    // What the title hears of the pointer does not count there; what closes it for the keyboard or a drag does.
    if (byCard && (next || (!dismissedRef.current && !quietRef.current))) return;
    if (next) {
      openTitle(false);
      return;
    }
    if (openedByFocusRef.current && !dismissedRef.current && !quietRef.current) return;
    close("title");
    // Not after Esc, which closes what is open and opens nothing.
    if (!quietRef.current && !dismissedRef.current) reopenFocusedTitle?.();
  }, [byCard, close, openTitle]);

  const onCardPoint = useCallback((event: PointerEvent | null) => {
    if (event?.pointerType === "touch") return;
    const box = event && titleRef.current?.getBoundingClientRect();
    const isPointed =
      !!box && event.clientX >= box.left && event.clientX <= box.right && event.clientY >= box.top && event.clientY <= box.bottom;
    if (isPointed === isPointedRef.current) return;
    isPointedRef.current = isPointed;
    if (isPointed) return openTitle(false);
    const isDismissed = dismissedRef.current;
    dismissedRef.current = false;
    if (openedByFocusRef.current) return;
    close("title");
    if (!quietRef.current && !isDismissed) reopenFocusedTitle?.();
  }, [close, openTitle]);

  /** A press ends it until the pointer has left the title. */
  const onCardPress = useCallback(() => {
    if (openedByFocusRef.current || !isPointedRef.current) return;
    dismissedRef.current = true;
    close("title");
  }, [close]);

  const onUndoOpenChange = useCallback((next: boolean) => {
    if (next) setOpen("undo");
    else close("undo");
  }, [close]);

  const onCardFocus = useCallback((event: FocusEvent<HTMLElement>) => {
    if (event.target !== event.currentTarget) return;
    if (lastInputWasTouch || !matchesFocusVisible(event.currentTarget)) return;
    const reopen = () => openTitle(true);
    reopenFocusedTitle = reopen;
    // In the next frame: a card that comes with the focus takes its cells right after, and its title may fit then.
    requestAnimationFrame(() => reopenFocusedTitle === reopen && openTitle(true));
  }, [openTitle]);

  const onCardBlur = useCallback((event: FocusEvent<HTMLElement>) => {
    if (event.target !== event.currentTarget) return;
    reopenFocusedTitle = null;
    dismissedRef.current = false;
    openedByFocusRef.current = false;
    close("title");
  }, [close]);

  return {
    titleOpen: open === "title",
    undoOpen: open === "undo",
    titleRef,
    quietRef,
    dismissedRef,
    onTitleOpenChange,
    onUndoOpenChange,
    onCardFocus,
    onCardBlur,
    byCard,
    onCardPoint,
    onCardPress,
  };
}

export type CardTooltips = ReturnType<typeof useCardTooltips>;

export function CutTitle({
  tooltips,
  title,
  className,
  titleRole = "explorer-card-title",
  isSilent = false,
  as: Element = "p",
}: {
  tooltips: CardTooltips;
  title: string;
  className?: string;
  titleRole?: string;
  /** The card's menu is open. */
  isSilent?: boolean;
  /** `span` inside a button. */
  as?: "p" | "span";
}) {
  const { active } = useDndContext();
  // An overlay that a key opens (the launcher, a create window) leaves the pointer where it was.
  const isCovered = useQuickCaptureStore((state) => state.activeOverlay !== null);
  const isAdding = useQuickAddStore((state) => state.open !== null);
  const isQuiet = active !== null || isSilent || isCovered || isAdding;
  const { byCard, quietRef, dismissedRef, onTitleOpenChange, titleOpen, titleRef } = tooltips;

  useEffect(() => {
    quietRef.current = isQuiet;
    if (isQuiet) onTitleOpenChange(false);
  }, [isQuiet, quietRef, onTitleOpenChange]);

  return (
    <TooltipProvider>
      {/* The balloon lies over the cards beside this one and takes no press meant for them (`globals.css`). */}
      <Tooltip disableHoverableContent open={titleOpen} onOpenChange={onTitleOpenChange}>
        <TooltipTrigger asChild>
          <Element
            ref={titleRef}
            data-triage-role={titleRole}
            className={cn(className)}
            onPointerLeave={() => {
              if (!byCard) dismissedRef.current = false;
            }}
          >
            {title}
          </Element>
        </TooltipTrigger>
        <TooltipContent
          side="top"
          sideOffset={4}
          collisionPadding={8}
          hideWhenDetached
          aria-hidden="true"
          className="explorer-title-tooltip"
          data-triage-role="explorer-title-tooltip"
          onEscapeKeyDown={() => {
            dismissedRef.current = true;
          }}
        >
          {title}
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
}
