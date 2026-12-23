import { useCallback, useEffect, useRef } from "react";

/**
 * Tells an answer whether the dialog that asked is still the one shown. `shown` changes with each opening
 * and closing; the returned function, called as the dialog asks, gives a check for after the answer.
 */
export function useOpening(shown: unknown): () => () => boolean {
  const opening = useRef(0);
  useEffect(
    () => () => {
      opening.current += 1;
    },
    [shown],
  );
  return useCallback(() => {
    const mine = opening.current;
    return () => opening.current === mine;
  }, []);
}
