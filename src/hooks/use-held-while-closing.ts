"use client";

import { useState } from "react";

/**
 * What a window shows, which stands still while it fades out: its state may start again at the first step the moment it
 * closes, and that step would show for an instant.
 */
export function useHeldWhileClosing<T>(isOpen: boolean, value: T): T {
  const [held, setHeld] = useState(() => value);
  if (isOpen && !Object.is(held, value)) setHeld(() => value);
  return isOpen ? value : held;
}
