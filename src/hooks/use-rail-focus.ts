"use client";

import { createContext, useContext, useEffect, useEffectEvent, useLayoutEffect, useMemo, useReducer, useRef, useState, type FocusEvent, type KeyboardEvent } from "react";
import { isFocusFree } from "@/lib/grid-stop";

// The rail as one Tab stop with arrow keys (SPEC §Sidebar, Keyboard). The entries are the elements with a
// `data-sidebar-key`, in the order of the document.

type Rail = {
  /** The entry that `Tab` enters at. */
  stop: string;
  /** The page beside the rail: what was opened from an entry closes when it changes. */
  page: string;
  /** An entry came, went, or takes the focus no more. */
  tellChange: () => void;
};

const RailContext = createContext<Rail | null>(null);
export const RailProvider = RailContext.Provider;

/** The page beside the rail; `""` for an entry drawn alone. */
export const useRailPage = (): string => useContext(RailContext)?.page ?? "";

/** Closes an entry's open window as the user would when the page beside the rail changes under it. */
export function useClosesWithPage(isOpen: boolean, close: () => void) {
  const page = useRailPage();
  const seen = useRef(page);
  const leave = useEffectEvent(() => {
    if (isOpen) close();
  });
  useEffect(() => {
    if (seen.current === page) return;
    // Taken as its own first: a window that cannot close now stays on the new page.
    seen.current = page;
    leave();
  }, [page]);
}

/** The place of an entry in the Tab order. One drawn outside a rail has its own. */
export function useRailTabIndex(key: string, isDisabled: boolean): 0 | -1 | undefined {
  const rail = useContext(RailContext);
  const tellChange = rail?.tellChange;
  useLayoutEffect(() => {
    tellChange?.();
    return tellChange;
  }, [tellChange, isDisabled]);
  if (rail === null) return undefined;
  return rail.stop === key ? 0 : -1;
}

const entriesOf = (rail: HTMLElement): HTMLElement[] => [...rail.querySelectorAll<HTMLElement>("[data-sidebar-key]:not(:disabled)")];
const keyOf = (entry: HTMLElement): string => entry.dataset.sidebarKey ?? "";

/** The entry an event is on. React hands up those of the windows an entry opened, and the path lies inside the rail. */
function entryOf({ currentTarget, target }: { currentTarget: HTMLElement; target: EventTarget }): HTMLElement | null {
  return target instanceof HTMLElement && target.dataset.sidebarKey !== undefined && currentTarget.contains(target) ? target : null;
}

/**
 * `Tab` enters at the entry that had the focus last on this visit of the page, else at the page's own entry
 * (`current`), else at the first. When the entry that is remembered goes, the next in its place follows it, else the
 * one above, with the focus if it had that; not when the page changed with it, since the page has the focus then.
 */
export function useRailFocus<Element extends HTMLElement>(page: string, current: string | null, first: string) {
  const railRef = useRef<Element>(null);
  const [memory, setMemory] = useState<{ key: string; isFocused: boolean } | null>(null);
  const [visited, setVisited] = useState(page);
  const [changes, tellChange] = useReducer((count: number) => count + 1, 0);
  const drawn = useRef<{ page: string; keys: string[] }>({ page, keys: [] });

  // A focus that stays on the rail while the page changes is on the new page.
  if (visited !== page) {
    setVisited(page);
    if (memory?.isFocused !== true) setMemory(null);
  }
  const stop = memory?.key ?? current ?? first;

  // A layout effect: the page may give a free focus a place of its own right after.
  useLayoutEffect(() => {
    if (railRef.current === null) return;
    const entries = entriesOf(railRef.current);
    const keys = entries.map(keyOf);
    const before = drawn.current;
    drawn.current = { page, keys };
    if (memory === null || keys.includes(memory.key)) return;
    const place = before.keys.indexOf(memory.key);
    const next = [...before.keys.slice(place + 1), ...before.keys.slice(0, Math.max(place, 0)).reverse()].find((key) => keys.includes(key));
    if (next === undefined || (memory.isFocused && before.page !== page)) return setMemory(null);
    // Asked now: the page may have given the focus a place already, before the rail heard that its entry lost it.
    const focused = document.activeElement;
    const isLost = isFocusFree() || (focused instanceof HTMLElement && railRef.current.contains(focused) && keyOf(focused) === memory.key);
    if (memory.isFocused && isLost) entries[keys.indexOf(next)].focus();
    else setMemory({ key: next, isFocused: false });
  }, [page, memory, changes]);

  function onFocus(event: FocusEvent<Element>) {
    const entry = entryOf(event);
    if (entry) setMemory({ key: keyOf(entry), isFocused: true });
  }

  function onBlur(event: FocusEvent<Element>) {
    const entry = entryOf(event);
    if (entry) setMemory({ key: keyOf(entry), isFocused: false });
  }

  function onKeyDown(event: KeyboardEvent<Element>) {
    const entry = entryOf(event);
    const step = event.key === "ArrowDown" ? 1 : event.key === "ArrowUp" ? -1 : 0;
    if (entry === null || step === 0 || event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) return;
    // At the ends too: the rail would scroll.
    event.preventDefault();
    const entries = entriesOf(event.currentTarget);
    entries[entries.indexOf(entry) + step]?.focus();
  }

  const rail = useMemo(() => ({ stop, page, tellChange }), [stop, page]);
  return { rail, railProps: { ref: railRef, onFocus, onBlur, onKeyDown } };
}
