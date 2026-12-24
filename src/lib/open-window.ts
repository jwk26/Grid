// What a toast's 열기 or 보기 asks before it leads away (SPEC §Quick Capture, "The idea window"): the open window
// that can hold text. One window is open at a time; the create and edit window registers here too (Phase 65).

/** Gives the focus back to what had it before the window, if nothing has taken it by then. */
export type GiveFocusBack = () => void;

type Leave = () => Promise<GiveFocusBack | null>;

let leave: Leave | null = null;

/**
 * An open window says how it is left. With text it asks first. It answers once it is closed and no longer holds
 * the focus, or with `null` when it stays.
 */
export function registerOpenWindow(ask: Leave): () => void {
  leave = ask;
  return () => {
    if (leave === ask) leave = null;
  };
}

/** Leaves the open window, if there is one; `null` when it stays, and the caller does nothing. */
export const leaveOpenWindow = (): Promise<GiveFocusBack | null> => (leave === null ? Promise.resolve(() => {}) : leave());
