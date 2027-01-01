"use client";

import { useSyncExternalStore } from "react";
import type { UrgencyLevel } from "@/types";

/**
 * The seam between the rail's marks and the development state switch (SPEC §Development state switch). Like
 * `forced-backup.ts` it is in the production bundle on purpose: a registry that holds nothing unless the
 * development panel has registered something.
 */
export type ForcedRailMarks = Readonly<{
  /** The number of ideas; `null` for the real one. */
  ideas: number | null;
  /** The Calendar's level, `"none"` for no mark; `null` for the real one. */
  urgency: NonNullable<UrgencyLevel> | "none" | null;
}>;

export const REAL_RAIL_MARKS: ForcedRailMarks = { ideas: null, urgency: null };

const listeners = new Set<() => void>();
let forced = REAL_RAIL_MARKS;

/** Called by the development panel only. */
export function registerForcedRailMarks(marks: ForcedRailMarks): void {
  forced = marks;
  for (const listener of [...listeners]) listener();
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

/** The marks as they are, or as the development switch forces them. */
export function useRailMarks(ideas: number, urgency: UrgencyLevel): { ideas: number; urgency: UrgencyLevel } {
  const marks = useSyncExternalStore(subscribe, () => forced, () => REAL_RAIL_MARKS);
  return {
    ideas: marks.ideas ?? ideas,
    urgency: marks.urgency === null ? urgency : marks.urgency === "none" ? null : marks.urgency,
  };
}
