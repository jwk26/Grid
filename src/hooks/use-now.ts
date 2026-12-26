"use client";

import { addDays, startOfDay } from "date-fns";
import { useEffect, useState } from "react";

/** A timer stands still while the computer sleeps, so the clock itself is looked at this often. */
const CHECK_MS = 60_000;

/** The first time after `now` at which something changes: local midnight, or right after a moment. */
function nextChange(now: number, moments: readonly number[]): number {
  let next = startOfDay(addDays(now, 1)).getTime();
  for (const moment of moments) {
    if (moment >= now && moment < next) next = moment + 1;
  }
  return next;
}

/**
 * The time that a screen is drawn with. It changes at local midnight, right after each of `moments`, and
 * when the tab is looked at again (SPEC Grid cards, "Time alone redraws the cards"); nothing is fetched.
 * The next change is counted from the kept time and not from the clock, so a moment that arrives when it
 * is already behind the clock counts at once.
 */
export function useNow(moments: readonly number[]): number {
  const [now, setNow] = useState(() => Date.now());
  const nextAt = nextChange(now, moments);

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>;
    const wait = () => {
      timer = setTimeout(check, Math.min(Math.max(nextAt - Date.now(), 0), CHECK_MS));
    };
    const check = () => {
      const clock = Date.now();
      // Behind the kept time, the clock was set back.
      if (clock >= nextAt || clock < now) setNow(clock);
      else wait();
    };
    const look = () => {
      if (document.visibilityState === "visible") setNow(Date.now());
    };
    wait();
    document.addEventListener("visibilitychange", look);
    window.addEventListener("focus", look);
    return () => {
      clearTimeout(timer);
      document.removeEventListener("visibilitychange", look);
      window.removeEventListener("focus", look);
    };
  }, [nextAt, now]);

  return now;
}
