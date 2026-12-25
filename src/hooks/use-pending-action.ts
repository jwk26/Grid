"use client";

import { useCallback, useRef, useState } from "react";

/**
 * The button of a pending action. While its own action runs it looks disabled and `run` ignores its press, but
 * it can hold the focus, which a `disabled` button drops to the page: a refusal then leaves it here.
 * `blocked`: another action holds it. `dimmed`: it can do nothing yet and holds the focus too; its press is the
 * caller's to ignore.
 */
export const pendingButton = (busy: boolean, blocked = false, dimmed = false) =>
  busy || dimmed
    ? ({ "aria-busy": busy, "aria-disabled": true, "data-disabled": "" } as const)
    : { "aria-busy": false, disabled: blocked };

/**
 * A server-confirmed action (SPEC §Write feel, group 3): the control that started it is busy
 * until the function answers, and a second press while it runs does nothing. The busy state is
 * immediate; the loader inside it waits for `DISPLAY_DELAY_MS` (`PendingLoader`).
 */
export function usePendingAction() {
  const [busy, setBusy] = useState(false);
  const runningRef = useRef(false);

  const run = useCallback(async <T,>(action: () => Promise<T>): Promise<T | undefined> => {
    if (runningRef.current) return undefined;
    runningRef.current = true;
    setBusy(true);
    try {
      return await action();
    } finally {
      runningRef.current = false;
      setBusy(false);
    }
  }, []);

  return { busy, run };
}
