import { isSameDay } from "date-fns";
import type { AccountRows } from "@/lib/utils/calendar-list";
import { onDay } from "@/lib/utils/deadline";
import { isLaterThanParent, judgeStep, sameDue, type Due } from "@/lib/utils/deadline-question";
import { listPull, type PullRow } from "@/lib/utils/pull-deadlines";
import type { Bit, Chunk, Node } from "@/types";

// What a drop on the Calendar comes to (SPEC Calendar, "What a drop does"), by pointer and by key. Pure.

export type CalendarDropItem = { id: string; type: "node" | "bit" | "chunk" };

/** A day by any moment in it, or the left list. */
export type CalendarDropTarget = { kind: "day"; day: number } | { kind: "list"; /** Only what comes from a day can lose its date. */ isFromDay: boolean };

type SetDue = { deadline: number; deadlineAllDay: boolean };

export type CalendarDropAnswer =
  /** The item has gone, it was let go in the list it came from, or it has no date to lose. */
  | { kind: "none" }
  /** Let go on the day it shows: nothing is written. */
  | { kind: "own-day" }
  /** What it has stored, while another date of it still waits: that one is not wanted any more. */
  | { kind: "back"; due: SetDue | null }
  | { kind: "clear" }
  /** A step later than its task's deadline and than its project's too. */
  | { kind: "refused"; title: string; due: SetDue }
  | {
      kind: "day";
      due: SetDue;
      /** The project of a task, or the task of a step, that is due before `due`: it is asked about first. */
      earlierParent: Node | Bit | null;
      /** What is inside and later than `due`; empty when there is nothing to ask. */
      pull: PullRow[];
    };

const NOTHING_WAITS: ReadonlyMap<string, Due> = new Map();

/**
 * `rows`: what the Calendar holds as the item is let go (`calendarRows()`), as it is stored; it is judged by them.
 * `shown`: the dates on screen that are not stored yet, by the item.
 */
export function calendarDrop({ id, type }: CalendarDropItem, target: CalendarDropTarget, rows: AccountRows, shown = NOTHING_WAITS): CalendarDropAnswer {
  const all: Record<CalendarDropItem["type"], ReadonlyArray<Node | Bit | Chunk>> = { node: rows.nodes, bit: rows.bits, chunk: rows.chunks };
  const item = all[type].find((row) => row.id === id);
  if (!item) return { kind: "none" };
  const stored: Due =
    "time" in item ? { deadline: item.time, deadlineAllDay: item.timeAllDay } : { deadline: item.deadline, deadlineAllDay: item.deadlineAllDay };

  const before = shown.get(id) ?? stored;

  if (target.kind === "list") {
    if (!target.isFromDay || before.deadline === null) return { kind: "none" };
    return stored.deadline === null ? { kind: "back", due: null } : { kind: "clear" };
  }
  // By the day and not by the moment: in an hour that the clock repeats, the same time is two moments.
  if (before.deadline !== null && isSameDay(before.deadline, target.day)) return { kind: "own-day" };
  const due = onDay(target.day, before);
  if (sameDue(due, stored)) return { kind: "back", due };

  if (type === "chunk") {
    const task = rows.bits.find((row) => row.id === item.parentId);
    if (!task) return { kind: "none" };
    const project = rows.nodes.find((row) => row.id === task.parentId) ?? null;
    const judgement = judgeStep(due, { task, project });
    if (judgement === "refuse") return { kind: "refused", title: item.title, due };
    return { kind: "day", due, earlierParent: judgement === "ask" ? task : null, pull: [] };
  }
  const pull = listPull({ table: type === "node" ? "nodes" : "bits", id }, { before: stored, due, rows });
  // A project is not held to its parent's deadline by a drop (user, 2026-12-24).
  const project = type === "bit" ? (rows.nodes.find((row) => row.id === item.parentId) ?? null) : null;
  return { kind: "day", due, earlierParent: isLaterThanParent(due, project) ? project : null, pull };
}
