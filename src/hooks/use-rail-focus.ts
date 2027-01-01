"use client";

import { createContext, useContext, useEffect, useEffectEvent, useLayoutEffect, useMemo, useReducer, useRef, useState, type FocusEvent, type KeyboardEvent } from "react";
import { isDragActive } from "@/lib/dialog-layer";
import { isFocusFree } from "@/lib/grid-stop";

// The rail as one Tab stop with arrow keys (SPEC §Sidebar, Keyboard). Its stops are the elements with a
// `data-rail-stop`, an id of their own, in the order of the document. The drawer's rows are a list of the same kind.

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

/** The place of a stop in the Tab order. One drawn outside a rail has its own. */
export function useRailTabIndex(stop: string, isDisabled: boolean): 0 | -1 | undefined {
  const rail = useContext(RailContext);
  const tellChange = rail?.tellChange;
  useLayoutEffect(() => {
    tellChange?.();
    return tellChange;
  }, [tellChange, stop, isDisabled]);
  if (rail === null) return undefined;
  return rail.stop === stop ? 0 : -1;
}

const entriesOf = (rail: HTMLElement): HTMLElement[] => [...rail.querySelectorAll<HTMLElement>("[data-rail-stop]:not(:disabled)")];
const keyOf = (entry: HTMLElement): string => entry.dataset.railStop ?? "";
/** Stops that fill each other's places (`data-rail-places`): the Favorites, their slots and the drawer's button. */
const placesOf = (entries: HTMLElement[]): string[] => entries.filter((entry) => entry.closest("[data-rail-places]") !== null).map(keyOf);

/** The entry an event is on. React hands up those of the windows an entry opened, and the path lies inside the rail. */
function entryOf({ currentTarget, target }: { currentTarget: HTMLElement; target: EventTarget }): HTMLElement | null {
  return target instanceof HTMLElement && target.dataset.railStop !== undefined && currentTarget.contains(target) ? target : null;
}

/**
 * `Tab` enters at the entry that had the focus last on this visit of the page, else at the page's own entry
 * (`current`), else at the first. When the entry that is remembered goes, the next in its place follows it, else the
 * one above, with the focus if it had that; not when the page changed with it, since the page has the focus then.
 * Among stops that fill each other's places the next is what stands there now, though it is new, else their last.
 */
export function useRailFocus<Element extends HTMLElement>(page: string, current: string | null, first: string) {
  const railRef = useRef<Element>(null);
  const [memory, setMemory] = useState<{ key: string; isFocused: boolean } | null>(null);
  const [visited, setVisited] = useState(page);
  const [, tellChange] = useReducer((count: number) => count + 1, 0);
  const drawn = useRef<{ page: string; keys: string[]; places: string[] }>({ page, keys: [], places: [] });

  // A focus that stays on the rail while the page changes is on the new page.
  if (visited !== page) {
    setVisited(page);
    if (memory?.isFocused !== true) setMemory(null);
  }
  const stop = memory?.key ?? current ?? first;

  const settle = useEffectEvent(() => {
    if (railRef.current === null) return;
    const entries = entriesOf(railRef.current);
    const keys = entries.map(keyOf);
    const before = drawn.current;
    const places = placesOf(entries);
    drawn.current = { page, keys, places };
    if (memory === null || keys.includes(memory.key)) return;
    const place = before.keys.indexOf(memory.key);
    const filled = before.places.indexOf(memory.key);
    const next = (filled === -1 ? undefined : places[Math.min(filled, places.length - 1)]) ?? [...before.keys.slice(place + 1), ...before.keys.slice(0, Math.max(place, 0)).reverse()].find((key) => keys.includes(key));
    // Given to another entry already, as to the drawer's button for a Favorite that went in there.
    if (entries.some((entry) => entry === document.activeElement)) return;
    if (next === undefined || (memory.isFocused && before.page !== page)) return setMemory(null);
    // Asked now: the page may have given the focus a place already, before the rail heard that its entry lost it.
    const focused = document.activeElement;
    const isLost = isFocusFree() || (focused instanceof HTMLElement && railRef.current.contains(focused) && keyOf(focused) === memory.key);
    const passesOn = memory.isFocused && isLost;
    if (passesOn) entries[keys.indexOf(next)].focus();
    // Said here too: a window in the background hears of no focus.
    setMemory({ key: next, isFocused: passesOn });
  });
  // A layout effect: the page may give a free focus a place of its own right after. At every drawing, since a new
  // order counts too.
  useLayoutEffect(() => settle());

  function onFocus(event: FocusEvent<Element>) {
    const entry = entryOf(event);
    if (entry) setMemory({ key: keyOf(entry), isFocused: true });
  }

  function onBlur(event: FocusEvent<Element>) {
    const entry = entryOf(event);
    // The window went to the background, and the entry keeps the focus in it.
    if (entry === null || document.activeElement === entry) return;
    setMemory({ key: keyOf(entry), isFocused: false });
  }

  function onKeyDown(event: KeyboardEvent<Element>) {
    const entry = entryOf(event);
    const step = event.key === "ArrowDown" ? 1 : event.key === "ArrowUp" ? -1 : 0;
    // The arrows of a move by key are the move's.
    if (entry === null || step === 0 || isDragActive() || event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) return;
    // At the ends too: the rail would scroll.
    event.preventDefault();
    const entries = entriesOf(event.currentTarget);
    entries[entries.indexOf(entry) + step]?.focus();
  }

  const rail = useMemo(() => ({ stop, page, tellChange }), [stop, page]);
  return { rail, railProps: { ref: railRef, onFocus, onBlur, onKeyDown } };
}
