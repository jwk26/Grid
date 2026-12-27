"use client";

import { useCallback, useEffect, useRef } from "react";

/** A click follows its release at once by mouse. */
const CLICK_MS = 50;
/** By touch the focus change and the click come after the release, when they come at all. */
const TAP_MS = 400;

/**
 * Waits for the press in progress and what its click does; without one, for nothing. What a press is made on
 * would move under it when the part that it left folds at once. A tap has its `pointerup` before the focus moves, so
 * it is over with its click.
 */
export function usePressOver(): () => Promise<void> {
  const over = useRef<Promise<void> | null>(null);
  useEffect(() => {
    const until = new AbortController();
    const hear = { capture: true, signal: until.signal };
    let end: (afterMs: number) => void = () => {};
    const begin = () => {
      end(0);
      const press = new Promise<void>((resolve) => {
        let timer: ReturnType<typeof setTimeout> | undefined;
        end = (afterMs) => {
          clearTimeout(timer);
          timer = setTimeout(() => {
            if (over.current === press) over.current = null;
            resolve();
          }, afterMs);
        };
      });
      over.current = press;
    };
    window.addEventListener("pointerdown", begin, hear);
    window.addEventListener("pointerup", (event) => end(event.pointerType === "touch" ? TAP_MS : CLICK_MS), hear);
    for (const type of ["pointercancel", "contextmenu"]) window.addEventListener(type, () => end(CLICK_MS), hear);
    window.addEventListener("click", () => end(0), hear);
    return () => {
      until.abort();
      end(0);
    };
  }, []);
  return useCallback(async () => {
    // Another press can begin before the first has ended.
    while (over.current !== null) await over.current;
  }, []);
}
