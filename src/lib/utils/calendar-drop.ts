import { isSameDay } from "date-fns";
import type { AccountRows } from "@/lib/utils/calendar-list";
import { onDay } from "@/lib/utils/deadline";
import { isLaterThanParent, judgeStep, type Due } from "@/lib/utils/deadline-question";
import { listPull, type PullRow } from "@/lib/utils/pull-deadlines";
import type { Bit, Chunk, Node } from "@/types";

// What a drop on the Calendar comes to (SPEC Calendar, "What a drop does"), by pointer and by key. Pure.

export type CalendarDropItem = { id: string; type: "node" | "bit" | "chunk" };

/** A day by any moment in it, or the left list. */
export type CalendarDropTarget = { kind: "day"; day: number } | { kind: "list"; /** Only what comes from a day can lose its date. */ isFromDay: boolean };

export type CalendarDropAnswer =
  /** The item has gone, it was let go in the list it came from, or it has no date to lose. */
  | { kind: "none" }
  /** Let go on the day it has: nothing is written. */
  | { kind: "own-day" }
  | { kind: "clear" }
  /** A step later than its task's deadline and than its project's too. */
  | { kind: "refused"; title: string }
  | {
      kind: "day";
      due: { deadline: number; deadlineAllDay: boolean };
      /** The project of a task, or the task of a step, that is due before `due`: it is asked about first. */
      earlierParent: Node | Bit | null;
      /** What is inside and later than `due`; empty when there is nothing to ask. */
      pull: PullRow[];
    };

/** `rows`: what the Calendar holds as the item is let go (`calendarRows()`), without a step's date that still waits in `stepQueue()`. */
export function calendarDrop({ id, type }: CalendarDropItem, target: CalendarDropTarget, rows: AccountRows): CalendarDropAnswer {
  const all: Record<CalendarDropItem["type"], ReadonlyArray<Node | Bit | Chunk>> = { node: rows.nodes, bit: rows.bits, chunk: rows.chunks };
  const item = all[type].find((row) => row.id === id);
  if (!item) return { kind: "none" };
  const before: Due =
    "time" in item ? { deadline: item.time, deadlineAllDay: item.timeAllDay } : { deadline: item.deadline, deadlineAllDay: item.deadlineAllDay };

  if (target.kind === "list") return { kind: target.isFromDay && before.deadline !== null ? "clear" : "none" };
  // By the day and not by the moment: in an hour that the clock repeats, the same time is two moments.
  if (before.deadline !== null && isSameDay(before.deadline, target.day)) return { kind: "own-day" };
  const due = onDay(target.day, before);

  if (type === "chunk") {
    const task = rows.bits.find((row) => row.id === item.parentId);
    if (!task) return { kind: "none" };
    const project = rows.nodes.find((row) => row.id === task.parentId) ?? null;
    const judgement = judgeStep(due, { task, project });
    if (judgement === "refuse") return { kind: "refused", title: item.title };
    return { kind: "day", due, earlierParent: judgement === "ask" ? task : null, pull: [] };
  }
  const pull = listPull({ table: type === "node" ? "nodes" : "bits", id }, { before, due, rows });
  // A project is not held to its parent's deadline by a drop (user, 2026-12-24).
  const project = type === "bit" ? (rows.nodes.find((row) => row.id === item.parentId) ?? null) : null;
  return { kind: "day", due, earlierParent: isLaterThanParent(due, project) ? project : null, pull };
}
