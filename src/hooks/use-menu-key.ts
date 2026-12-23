"use client";

import { useEffect, useRef, type KeyboardEvent, type RefObject } from "react";

// The keys that open an item's menu (SPEC §Item menus and Grid keyboard, "Opening"), shared by the Grid
// and the sidebar's built-in entries.

/**
 * The context-menu key, `Shift+F10`, and `Ctrl+Enter`, macOS's own key for it: a Mac has no context-menu
 * key, and its `F10` is often taken (user, 2026-12-23).
 */
export const isMenuKey = ({ key, shiftKey, ctrlKey, metaKey, altKey }: KeyboardEvent): boolean =>
  key === "ContextMenu" || (key === "F10" && shiftKey) || (key === "Enter" && ctrlKey && !shiftKey && !metaKey && !altKey);

/** Some browsers show their own menu for the context-menu key only as it comes up. */
export function refuseBrowserMenu(): void {
  const until = new AbortController();
  const options = { capture: true, signal: until.signal };
  window.addEventListener("contextmenu", (event) => event.preventDefault(), options);
  const end = () => setTimeout(() => until.abort());
  window.addEventListener("keyup", end, options);
  window.addEventListener("blur", end, { signal: until.signal });
}

/**
 * Whether the last press was a pointer's: a `contextmenu` event does not say it everywhere, and the system
 * may take the menu key for itself and send only that event. Heard on the window, since a press that closes
 * a menu never reaches what is under it.
 */
export function usePressedByPointer(): RefObject<boolean> {
  const byPointer = useRef(false);
  useEffect(() => {
    const options = { capture: true };
    const pointer = () => void (byPointer.current = true);
    // Not a repeat: a modifier may be held through a right-click.
    const key = (event: globalThis.KeyboardEvent) => {
      if (!event.repeat) byPointer.current = false;
    };
    window.addEventListener("pointerdown", pointer, options);
    window.addEventListener("keydown", key, options);
    return () => {
      window.removeEventListener("pointerdown", pointer, options);
      window.removeEventListener("keydown", key, options);
    };
  }, []);
  return byPointer;
}
