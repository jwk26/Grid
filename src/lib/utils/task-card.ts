import { formatDeadlineMark, formatMonthDay } from "@/lib/locale/format-date";
import type { Language } from "@/lib/locale/language";
import type { Bit, UrgencyLevel } from "@/types";
import { getUrgencyLevel } from "./urgency";

export type TaskCardContent = {
  isDone: boolean;
  due: { text: string; urgency: UrgencyLevel } | null;
};

/** What a task's card says of its deadline (SPEC Grid cards, A task's card): once it is complete, a plain date. */
export function getTaskCardContent(
  { status, deadline, deadlineAllDay }: Pick<Bit, "status" | "deadline" | "deadlineAllDay">,
  now: number,
  language: Language,
): TaskCardContent {
  const isDone = status === "complete";
  if (deadline === null) return { isDone, due: null };
  if (isDone) return { isDone, due: { text: formatMonthDay(deadline, language), urgency: null } };
  return {
    isDone,
    due: {
      text: formatDeadlineMark(deadline, deadlineAllDay, now, language),
      urgency: getUrgencyLevel(deadline, deadlineAllDay, now),
    },
  };
}
