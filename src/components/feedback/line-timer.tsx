"use client";

import { useLayoutEffect, useRef, type CSSProperties } from "react";

/**
 * The line timer (mockup DECISION "Inbox changes to main", user 2026-11-16): one shared part, shown
 * only where something can no longer be done when time runs out. It shrinks over `duration` in the
 * colour of the text where it sits; its look, and its stillness under reduced motion, are in
 * parts.css. The caller owns the clock, and starts the line over by giving it a new `key`.
 */
export type LineTimerProps = {
  /** Milliseconds from full to empty. */
  duration: number;
  paused?: boolean;
  /** What the caller's clock has left, in milliseconds; read each time `paused` changes. */
  remaining?: () => number;
  /** A still line at this part of its length, 0 to 1 (catalog specimens). */
  value?: number;
};

export function LineTimer({ duration, paused = false, remaining, value }: LineTimerProps) {
  const line = useRef<HTMLSpanElement>(null);

  // A hidden tab draws no frames, so a pause set there never reaches the animation, which comes back
  // ahead by the hidden time. Each pause and resume therefore puts the line where the clock is.
  useLayoutEffect(() => {
    const animation = line.current?.getAnimations?.()[0];
    if (animation && remaining) animation.currentTime = duration - remaining();
  }, [duration, paused, remaining]);

  const style: CSSProperties =
    value === undefined
      ? { animationDuration: `${duration}ms` }
      : { animationName: "none", transform: `translateX(${(value - 1) * 100}%)` };
  return (
    <span aria-hidden="true" data-part="timer" data-paused={paused ? "" : undefined}>
      <span data-slot="timer-line" ref={line} style={style} />
    </span>
  );
}
