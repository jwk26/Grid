import { isDeadlineAfter, normalizeDeadlineForComparison } from "@/lib/utils/deadline";

// When a create or edit window asks about its parent's deadline (SPEC "A deadline later than the parent's"),
// apart from what draws the question. Every rule reads the dates as they are now: the parent's can have been
// changed in another tab.

export type Due = { deadline: number | null; deadlineAllDay: boolean };
/** The project that holds the item, or `null` for an item on Home or without a parent. */
export type ParentDue = (Due & { id: string }) | null;
/** The user agreed that this project's deadline may move, up to this moment. */
export type Agreement = { parentId: string; upTo: number };

export const sameDue = (a: Due, b: Due): boolean => a.deadline === b.deadline && a.deadlineAllDay === b.deadlineAllDay;

export const isLaterThanParent = (item: Due, parent: ParentDue): boolean =>
  item.deadline !== null &&
  parent !== null &&
  parent.deadline !== null &&
  isDeadlineAfter(item.deadline, item.deadlineAllDay, parent.deadline, parent.deadlineAllDay);

/** What a date of a step comes to (SCHEMA Hook 2, scenarios 1 and 3): only its task's deadline can move with it. */
export function judgeStep(step: Due, { task, project }: { task: Due & { id: string }; project: ParentDue }): "fits" | "ask" | "refuse" {
  if (!isLaterThanParent(step, task)) return "fits";
  return isLaterThanParent(step, project) ? "refuse" : "ask";
}

const isCovered = (item: Due, parent: ParentDue, agreement: Agreement | null): boolean =>
  agreement !== null &&
  item.deadline !== null &&
  agreement.parentId === parent?.id &&
  normalizeDeadlineForComparison(item.deadline, item.deadlineAllDay) <= agreement.upTo;

/** Later than its parent, and not agreed to yet. */
export const mustAsk = (item: Due, parent: ParentDue, agreement: Agreement | null): boolean =>
  isLaterThanParent(item, parent) && !isCovered(item, parent, agreement);

/** Whether the save moves the parent's deadline too: only one that was agreed to. */
export const extendsParent = (item: Due, parent: ParentDue, agreement: Agreement | null): boolean =>
  isLaterThanParent(item, parent) && isCovered(item, parent, agreement);

export const agree = (item: Due, parent: ParentDue): Agreement | null =>
  parent === null || item.deadline === null
    ? null
    : { parentId: parent.id, upTo: normalizeDeadlineForComparison(item.deadline, item.deadlineAllDay) };

/** What is left of an agreement after a finished choice: nothing once the date fits, is cleared, or has another parent. */
export const afterChoice = (item: Due, parent: ParentDue, agreement: Agreement | null): Agreement | null =>
  isLaterThanParent(item, parent) && agreement?.parentId === parent?.id ? agreement : null;
