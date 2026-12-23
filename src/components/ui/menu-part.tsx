"use client";

import * as React from "react";

// What the dropdown and the context menu share: one menu part, whichever Radix primitive opened it
// (DESIGN_TOKENS Visual Stage Contract "Parts (Task 282)" and "Parts (Phase 60)"). The content is
// `data-surface="menu"`, each row `data-part="item"` with `data-variant="danger"`, `data-dim` (with an
// optional `data-part="reason"` line) and Radix's own `data-disabled` and `data-highlighted`;
// `data-pointing` on the content while the pointer moved last (Task 288). The look
// lives in `src/app/parts.css`, keyed by these slots; the classes are layout and motion only.

/**
 * Opens with motion and closes at once. While a closing menu animates, Radix keeps it mounted: a
 * second right-click would reopen it at the old place, or leave the page under the new one pressable.
 */
export const MENU_CONTENT_CLASS =
  "z-50 overflow-x-hidden overflow-y-auto data-[side=bottom]:slide-in-from-top-2 data-[side=left]:slide-in-from-right-2 data-[side=right]:slide-in-from-left-2 data-[side=top]:slide-in-from-bottom-2 data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:zoom-in-95";

/** The least distance between a menu and the window's edge. */
export const MENU_EDGE = 8;

const stop = (event: React.SyntheticEvent) => event.stopPropagation();

/**
 * A menu is drawn in a portal, but its events still bubble through React to the card that opened it.
 * None of these may start a drag, open the card, run a Grid key or open a second menu there. Pointer
 * events go through: Radix reads them on the document to tell a press outside the menu.
 */
export const KEEP_INSIDE_MENU = {
  onClick: stop,
  onContextMenu: (event: React.MouseEvent) => {
    event.preventDefault();
    event.stopPropagation();
  },
  onKeyDown: stop,
  // The row under the pointer has the focus as well; only the keyboard's row shows it (`parts.css`). A menu
  // that opens under a still pointer gets moves of nothing.
  onKeyDownCapture: (event: React.KeyboardEvent<HTMLElement>) => event.currentTarget.removeAttribute("data-pointing"),
  onPointerMoveCapture: (event: React.PointerEvent<HTMLElement>) => {
    if (event.movementX !== 0 || event.movementY !== 0) event.currentTarget.setAttribute("data-pointing", "");
  },
  onMouseDown: stop,
  onTouchStart: stop,
} as const;

const isRunKey = (key: string) => key === "Enter" || key === " ";

/**
 * One press of `Enter` or `Space` does one thing. Held, the key repeats: the repeats of the press that
 * opened a menu would run its first row, and those of the press that ran a row would press whatever got
 * the focus back. Call it with the press; its repeats are dropped until the key is up.
 * `isKey` names other keys that act so where it is called.
 */
export function dropKeyRepeats({ key, repeat }: { key: string; repeat: boolean }, isKey: (key: string) => boolean = isRunKey) {
  if (!isKey(key) || repeat) return;
  const until = new AbortController();
  const end = () => until.abort();
  window.addEventListener(
    "keydown",
    (event) => {
      if (!event.repeat) return end();
      if (!isKey(event.key)) return;
      event.preventDefault();
      event.stopImmediatePropagation();
    },
    { capture: true, signal: until.signal },
  );
  window.addEventListener("keyup", end, { capture: true, signal: until.signal });
  window.addEventListener("blur", end, { signal: until.signal });
}

/**
 * Closes the open menu, if there is one, and goes on once it has given the focus back, which Radix does
 * a moment after the menu is gone. A context menu can only be closed from inside, so it gets the `Esc`
 * it listens for, and the window whose menu it is does not hear that key. When the menu stays, so does
 * everything else.
 */
export function afterMenuCloses(then: () => void) {
  const isOpen = () => document.querySelector('[data-surface="menu"][data-state="open"]') !== null;
  if (!isOpen()) return then();
  document.addEventListener("keydown", (event) => event.stopImmediatePropagation(), { capture: true, once: true });
  document.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true, cancelable: true }));
  let tries = 0;
  const wait = () => {
    if (!isOpen()) setTimeout(then);
    else if ((tries += 1) < 20) setTimeout(wait);
  };
  setTimeout(wait);
}

export type MenuItemOwnProps = {
  variant?: "danger";
  /** Shown but not available: dimmed, focusable, and it runs nothing. */
  dim?: boolean;
  /** A line under the label that says why (the `reason` part). */
  reason?: React.ReactNode;
  /** The key that does the same on the Grid, as a faint chip. It does nothing inside the menu. */
  shortcut?: string;
};

type PrimitiveItemProps = {
  className?: string;
  children?: React.ReactNode;
  onSelect?: (event: Event) => void;
  onClick?: React.MouseEventHandler<HTMLDivElement>;
  onKeyDown?: React.KeyboardEventHandler<HTMLDivElement>;
  onPointerUp?: React.PointerEventHandler<HTMLDivElement>;
};

/** The menu part's row on a Radix menu's `Item`. */
export function createMenuItem<Props extends PrimitiveItemProps>(Item: React.ComponentType<Props>, slot: string) {
  return function MenuItem({
    variant,
    dim = false,
    reason,
    shortcut,
    children,
    onSelect,
    onClick,
    ...props
  }: Props & MenuItemOwnProps) {
    // The reason describes the row; it is not part of its name (stage 1 review 9).
    const reasonId = React.useId();
    const itemProps = {
      "data-slot": slot,
      "data-part": "item",
      "data-variant": variant,
      "data-dim": dim ? "" : undefined,
      "aria-disabled": dim ? true : undefined,
      "aria-describedby": reason === undefined ? undefined : reasonId,
      onSelect: (event: Event) => {
        if (dim) {
          // A dim item keeps the menu open and runs nothing (Task 282 work-plan review 8).
          event.preventDefault();
          return;
        }
        onSelect?.(event);
      },
      onClick: (event: React.MouseEvent<HTMLDivElement>) => {
        if (dim) return;
        onClick?.(event);
      },
      onKeyDown: dropKeyRepeats,
      // Only a click made in the menu runs a row. Radix also runs the row that a press begun elsewhere is
      // released on: near the window's edge the menu moves under the pointer, and the release of the very
      // right-click that opened it then moved the item to Trash.
      onPointerUp: (event: React.PointerEvent<HTMLDivElement>) => event.preventDefault(),
      ...props,
    } as unknown as Props;
    return (
      <Item {...itemProps}>
        {children}
        {shortcut === undefined ? null : <kbd aria-hidden="true">{shortcut}</kbd>}
        {reason === undefined ? null : (
          <span id={reasonId} aria-hidden="true" data-part="reason">
            {reason}
          </span>
        )}
      </Item>
    );
  };
}
