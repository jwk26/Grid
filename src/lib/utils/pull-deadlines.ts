import { startOfDay } from "date-fns";
import type { PullInNode } from "@/lib/db/schema";
import { getNodeCompletions } from "@/lib/utils/completion";
import { sameDue, type Due } from "@/lib/utils/deadline-question";
import type { Bit, Chunk, Node } from "@/types";

// What the pulling window lists and what its answer sends (SPEC The pulling window; SCHEMA Hook 2, "Which items the
// windows offer"): down through the chain of what is later than the item's new deadline.

type SetDue = { deadline: number; deadlineAllDay: boolean };

export type PullRow = {
  id: string;
  table: "nodes" | "bits" | "chunks";
  title: string;
  /** Of a project. */
  look: { icon: string; color: string } | null;
  /** How many listed rows it is inside. */
  depth: number;
  /** The listed row that it is right inside; `null` for what is right inside the item. */
  above: string | null;
  parentId: string;
  from: SetDue;
  to: SetDue;
};

/** An answered window: the date it was asked for, and the rows to move along; none for the item alone. */
export type PullAnswer = { due: Due; rows: readonly PullRow[] };
export type PulledItem = { table: "nodes" | "bits"; id: string };
/** The live projects and tasks of the account, and the steps of at least the tasks inside the item. */
export type LiveRows = { nodes: readonly Node[]; bits: readonly Bit[]; chunks: readonly Chunk[] };

/** The end of an all-day date as the database reckons it (`internal.deadline_after`), also on a day of 23 or 25 hours. */
const ALL_DAY_MS = 86_399_999;
const endOf = ({ deadline, deadlineAllDay }: SetDue) => (deadlineAllDay ? deadline + ALL_DAY_MS : deadline);
const isLater = (a: SetDue, b: SetDue) => endOf(a) > endOf(b);
const setDue = (deadline: number | null, deadlineAllDay: boolean): SetDue | null => (deadline === null ? null : { deadline, deadlineAllDay });
/** The date of any row, a step's too. */
const dueOf = (row: Node | Bit | Chunk) => ("time" in row ? setDue(row.time, row.timeAllDay) : setDue(row.deadline, row.deadlineAllDay));

/** The new day with the row's own time, or the deadline right above it when that is earlier. */
function pulled(from: SetDue, day: number, above: SetDue): SetDue {
  const to = { deadline: startOfDay(day).getTime(), deadlineAllDay: from.deadlineAllDay };
  if (!from.deadlineAllDay) {
    const time = new Date(from.deadline);
    to.deadline = new Date(day).setHours(time.getHours(), time.getMinutes(), time.getSeconds(), time.getMilliseconds());
  }
  return isLater(to, above) ? above : to;
}

const asOnGrid = (a: { x: number; y: number }, b: { x: number; y: number }) => a.y - b.y || a.x - b.x;

/** Every live row by its id, with whether it is finished: a project once everything in it is done. */
function readRows({ nodes, bits, chunks }: LiveRows) {
  const completions = getNodeCompletions(nodes, bits);
  const isLive = (row: Node | Bit | Chunk) => !("deletedAt" in row) || (row.deletedAt === null && row.archivedAt === null);
  const isDone = (row: Node | Bit | Chunk) => ("status" in row ? row.status === "complete" : completions.get(row.id) === "complete");
  const inside = <Row extends Node | Bit | Chunk>(rows: readonly Row[], parentId: string) => rows.filter((row) => row.parentId === parentId && isLive(row) && !isDone(row));
  return {
    isOpen: (row: Node | Bit | Chunk) => isLive(row) && !isDone(row),
    nodesIn: (id: string) => inside(nodes, id).sort(asOnGrid),
    bitsIn: (id: string) => inside(bits, id).sort(asOnGrid),
    chunksIn: (id: string) => inside(chunks, id).sort((a, b) => a.order - b.order),
  };
}

/** A first deadline, or one that is earlier than the last. */
export function isMovedEarlier(due: Due, before: Due): boolean {
  const [next, last] = [setDue(due.deadline, due.deadlineAllDay), setDue(before.deadline, before.deadlineAllDay)];
  return next !== null && (last === null || isLater(last, next));
}

/** What the window lists for a new deadline, each row before what is inside it. Empty: there is nothing to ask. */
export function listPull(item: PulledItem, { before, due, rows }: { before: Due; due: Due; rows: LiveRows }): PullRow[] {
  if (due.deadline === null || !isMovedEarlier(due, before)) return [];
  const limit: SetDue = { deadline: due.deadline, deadlineAllDay: due.deadlineAllDay };
  const read = readRows(rows);
  const list: PullRow[] = [];

  const addLate = (table: PullRow["table"], row: Node | Bit | Chunk, above: PullRow | null): PullRow | null => {
    const from = dueOf(row);
    if (from === null || !isLater(from, limit)) return null;
    const added: PullRow = {
      id: row.id,
      table,
      title: row.title,
      look: "color" in row && "icon" in row ? { icon: row.icon, color: row.color } : null,
      depth: above === null ? 0 : above.depth + 1,
      above: above?.id ?? null,
      parentId: row.parentId ?? "",
      from,
      to: pulled(from, limit.deadline, above?.to ?? limit),
    };
    list.push(added);
    return added;
  };
  const addSteps = (bitId: string, above: PullRow | null) => {
    for (const chunk of read.chunksIn(bitId)) addLate("chunks", chunk, above);
  };
  // Each project once: two moves that are not settled can show two of them each inside the other.
  const seen = new Set([item.id]);
  const addInside = (nodeId: string, above: PullRow | null) => {
    for (const bit of read.bitsIn(nodeId)) {
      const added = addLate("bits", bit, above);
      if (added !== null) addSteps(bit.id, added);
    }
    for (const node of read.nodesIn(nodeId)) {
      if (seen.has(node.id)) continue;
      seen.add(node.id);
      const added = addLate("nodes", node, above);
      if (added !== null) addInside(node.id, added);
    }
  };

  if (item.table === "bits") addSteps(item.id, null);
  else addInside(item.id, null);
  return list;
}

/** Whether a row is pulled when the user has unchecked `kept`: nothing inside one that stays is. */
export function isPulled(row: PullRow, list: readonly PullRow[], kept: ReadonlySet<string>): boolean {
  if (kept.has(row.id)) return false;
  const above = list.find(({ id }) => id === row.above);
  return above === undefined || isPulled(above, list, kept);
}

/**
 * What the answer sends: the pulled rows that are still as the window showed them. What another tab moved, finished or
 * took away meanwhile is left as it is, with what is inside it. `null`: nothing goes along.
 */
export function pullOf(pulledRows: readonly PullRow[], rows: LiveRows): PullInNode | null {
  const { isOpen } = readRows(rows);
  const now = new Map<string, Node | Bit | Chunk>([...rows.nodes, ...rows.bits, ...rows.chunks].map((row) => [row.id, row]));
  const sent = new Set<string>();
  // Only the kinds that have entries: a task's save takes steps alone.
  const pull: PullInNode = {};
  for (const { id, table, above, parentId, from, to } of pulledRows) {
    const row = now.get(id);
    const date = row && dueOf(row);
    if (!row || !date || !isOpen(row) || row.parentId !== parentId || !sameDue(date, from)) continue;
    if (above !== null && !sent.has(above)) continue;
    sent.add(id);
    if (table === "chunks") (pull.chunks ??= []).push({ id, time: to.deadline, timeAllDay: to.deadlineAllDay });
    else (pull[table] ??= []).push({ id, ...to });
  }
  return sent.size === 0 ? null : pull;
}
