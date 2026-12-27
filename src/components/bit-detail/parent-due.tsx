"use client";

import { createContext, useContext, type ReactNode } from "react";
import { useScreenLanguage } from "@/components/layout/redrawn-screen";
import { useCardCounts } from "@/hooks/use-card-counts";
import { useNow } from "@/hooks/use-now";
import { getProjectCardContent } from "@/lib/utils/project-card";
import type { Node, UrgencyLevel } from "@/types";

type ParentDue = {
  /** What the project's card says of its deadline; `isDate`: the day itself, and not "D-7" or the like in its place. */
  mark: { text: string; isDate: boolean; urgency: UrgencyLevel } | null;
  /** The time that it is drawn with. */
  now: number;
};

const ParentDueContext = createContext<ParentDue | null>(null);

/**
 * The deadline of the task's project, worked out once for the line above the title and for the one under a step that
 * is later than it (SPEC Bit Detail Popup, Head and "A step's date and time"). Around the open window alone, since the
 * popup itself is on every page.
 */
export function ParentDueProvider({ project, children }: { project: Node | null; children: ReactNode }) {
  const language = useScreenLanguage();
  const { nodes } = useCardCounts(null);
  const deadline = project?.deadline ?? null;
  const now = useNow(deadline === null ? [] : [deadline]);
  const due = project === null ? null : getProjectCardContent(project, nodes.get(project.id), now, language).due;
  // Without an urgency the card names the day.
  const mark = due && { ...due, isDate: due.urgency === null };
  return <ParentDueContext value={{ mark, now }}>{children}</ParentDueContext>;
}

export function useParentDue(): ParentDue {
  const due = useContext(ParentDueContext);
  if (due === null) throw new Error("useParentDue() needs a ParentDueProvider");
  return due;
}
