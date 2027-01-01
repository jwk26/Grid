"use client";

import type { LucideIcon } from "lucide-react";
import { useRef, useState, type ComponentPropsWithRef, type FocusEvent, type KeyboardEvent, type ReactNode } from "react";
import { dropKeyRepeats } from "@/components/ui/menu-part";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { useRailTabIndex } from "@/hooks/use-rail-focus";
import { isDragActive } from "@/lib/dialog-layer";
import { useToastAnchorStore } from "@/stores/toast-anchor-store";

/** The fixed keys of the rail (DESIGN_TOKENS "Parts (Phase 70)"); the comparison map pairs by them. */
export type SidebarKey =
  | "home" | "add" | "launcher" | "inbox" | "calendar" | "archive" | "trash" | "theme" | "account"
  | "favorite" | "slot" | "drawer";

/** From the rail's edge to the balloon's tail, which Radix adds to the offset by itself. */
const BALLOON_GAP = 4;

function isFocusVisible(element: Element): boolean {
  try {
    return element.matches(":focus-visible");
  } catch {
    return false;
  }
}

export type SidebarEntryProps = Omit<ComponentPropsWithRef<"button">, "title"> & {
  sidebarKey: SidebarKey;
  /** Its place in the rail's Tab stop, where several entries share a key. */
  railStop?: string;
  icon?: LucideIcon;
  /** In place of the icon. */
  drawing?: ReactNode;
  /** Its name: what assistive technology calls it, and its balloon. */
  label: string;
  /** What assistive technology calls it while it carries a mark; the balloon keeps the name. */
  markedName?: string;
  /** The balloon in place of the name; `null` for none. */
  balloon?: ReactNode;
  /** The page in view is its page. */
  isCurrent?: boolean;
  /** Its own list or window is open. */
  isOpen?: boolean;
  /** Its menu is open: it keeps the look of the pointer, so that the menu's owner shows. */
  isMenuOpen?: boolean;
  /** The drag that is going on has a use for it, so it does not dim. */
  isBright?: boolean;
  /** How it is moved by key. */
  describedBy?: string;
};

/**
 * One entry of the rail (SPEC §Sidebar). Its name shows beside it for the pointer and for the keyboard's focus; the
 * look is in `parts.css`. A held key presses it once.
 */
export function SidebarEntry({
  sidebarKey,
  railStop = sidebarKey,
  icon: Icon,
  drawing,
  label,
  markedName,
  balloon,
  isCurrent = false,
  isOpen = false,
  isMenuOpen = false,
  isBright = false,
  describedBy,
  children: marks,
  onFocus,
  onKeyDown,
  ref,
  ...rest
}: SidebarEntryProps) {
  const tabIndex = useRailTabIndex(railStop, rest.disabled === true);
  const [isAsked, setIsAsked] = useState(false);
  const [offset, setOffset] = useState(BALLOON_GAP);
  const buttonRef = useRef<HTMLButtonElement | null>(null);
  /** The focus came in this frame, and what scrolls now is its doing. */
  const isFocusNew = useRef(false);
  // The drags of the Grid and the Calendar tell the store; the others are asked as the balloon would open.
  const isDragging = useToastAnchorStore((state) => state.dragActive);
  const content = balloon === undefined ? label : balloon;
  const isHeldBack = isOpen || isMenuOpen || isDragging || content === null;
  // Forgotten, not only hidden: Radix does not tell when the pointer leaves a balloon that is held back.
  if (isHeldBack && isAsked) setIsAsked(false);

  function handleOpenChange(next: boolean) {
    const button = buttonRef.current;
    if (!next) {
      // The focus itself scrolls a rail that is too long for the window, and Radix closes a balloon on any scroll.
      if (window.event?.type === "scroll" && isFocusNew.current && button !== null && isFocusVisible(button)) return;
      return setIsAsked(false);
    }
    if (isHeldBack || isDragActive()) return;
    const rail = button?.closest('[data-part="sidebar"]');
    if (button && rail) setOffset(rail.getBoundingClientRect().right - button.getBoundingClientRect().right + BALLOON_GAP);
    setIsAsked(true);
  }

  return (
    <TooltipProvider>
      <Tooltip disableHoverableContent open={isAsked && !isHeldBack} onOpenChange={handleOpenChange}>
        <TooltipTrigger asChild>
          <button
            type="button"
            {...rest}
            ref={(element) => {
              buttonRef.current = element;
              if (typeof ref === "function") return ref(element);
              if (ref) ref.current = element;
            }}
            aria-current={isCurrent ? "page" : undefined}
            // The balloon says no more than the name.
            aria-describedby={describedBy}
            aria-label={markedName ?? label}
            data-dim={isDragging && !isBright ? "" : undefined}
            data-hot={isMenuOpen ? "" : undefined}
            data-pressed={isOpen ? "" : undefined}
            data-rail-stop={railStop}
            data-sidebar-key={sidebarKey}
            tabIndex={tabIndex}
            onFocus={(event: FocusEvent<HTMLButtonElement>) => {
              onFocus?.(event);
              isFocusNew.current = true;
              // A frame tells its scrolls before it runs these.
              requestAnimationFrame(() => (isFocusNew.current = false));
              // Given back to a mouse's press, or by a window that the mouse closes: no balloon. Radix opens it unless this is prevented.
              if (!isFocusVisible(event.currentTarget)) event.preventDefault();
            }}
            onKeyDown={(event: KeyboardEvent<HTMLButtonElement>) => {
              dropKeyRepeats(event);
              onKeyDown?.(event);
            }}
          >
            {Icon ? <Icon aria-hidden="true" data-slot="sidebar-icon" strokeWidth={1.5} /> : drawing}
            {marks}
          </button>
        </TooltipTrigger>
        <TooltipContent className="explorer-title-tooltip" data-sidebar-balloon="" side="right" sideOffset={offset}>
          {content}
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
}
