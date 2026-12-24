import { act } from "@testing-library/react";
import { useSyncExternalStore } from "react";

// A mocked hook that reads a plain object is not asked again when only a parent draws: the compiler keeps the
// component whose props are the same. `useRedraw()` in the mock and `redraw()` after a change stand for the
// subscription that the real hook has.

let version = 0;
const listeners = new Set<() => void>();
/** For a mocked `liveRead()`, which reads again then. */
export const onRedraw = (listener: () => void) => {
  listeners.add(listener);
  return () => void listeners.delete(listener);
};

export const useRedraw = (): number => useSyncExternalStore(onRedraw, () => version, () => version);

export const redraw = (): void =>
  act(() => {
    version += 1;
    listeners.forEach((listener) => listener());
  });
