import { formatDeadlineMark, formatMonthDay } from "@/lib/locale/format-date";
import type { Language } from "@/lib/locale/language";
import type { Node, UrgencyLevel } from "@/types";
import type { NodeCount } from "./completion";
import { getUrgencyLevel } from "./urgency";

export type ProjectCardContent = {
  /** The finished look. A project on Home never has it. */
  isDone: boolean;
  progress: { done: number; counted: number } | null;
  due: { text: string; urgency: UrgencyLevel } | null;
};

/**
 * What a project's card says of its content and its deadline (SPEC Grid cards, A project's card). The counts
 * can come after the cards: without one nothing is known yet, so the deadline is a plain date without
 * urgency, as it is once everything in the project is done, on Home too.
 */
export function getProjectCardContent(
  node: Pick<Node, "deadline" | "deadlineAllDay" | "level">,
  count: NodeCount | undefined,
  now: number,
  language: Language,
): ProjectCardContent {
  const { deadline, deadlineAllDay } = node;
  const isCalm = count === undefined || count.allDone;
  let due: ProjectCardContent["due"] = null;
  if (deadline !== null) {
    due = isCalm
      ? { text: formatMonthDay(deadline, language), urgency: null }
      : {
          text: formatDeadlineMark(deadline, deadlineAllDay, now, language),
          urgency: getUrgencyLevel(deadline, deadlineAllDay, now),
        };
  }
  return {
    isDone: node.level !== 0 && count?.allDone === true,
    progress: count === undefined || count.counted === 0 ? null : { done: count.done, counted: count.counted },
    due,
  };
}
