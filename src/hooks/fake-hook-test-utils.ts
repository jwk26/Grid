import { useSyncExternalStore } from "react";

// The tests run compiled code (vitest.config.ts), which keeps what it drew while nothing tells it of a
// change. A fake hook therefore tells React as the real one does, or gives a new object.

const listeners = new Set<() => void>();
let changes = 0;

/** Called inside a fake hook: whoever uses it draws again at `tellFakeChange()`. */
export function useFakeChange(): void {
  useSyncExternalStore(
    (listener) => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    () => changes,
  );
}

/** After a fake's value changed, inside `act()`. */
export function tellFakeChange(): void {
  changes += 1;
  listeners.forEach((listener) => listener());
}

/** Reads a fake's state that a test changes in place: a new object at each change, the same one between. */
export function copyOnChange<T extends object>(state: T): () => T {
  let copy = { ...state };
  return () => {
    if ((Object.keys(state) as (keyof T)[]).some((key) => !Object.is(state[key], copy[key]))) copy = { ...state };
    return copy;
  };
}
