import type { Bit, Chunk, Node } from "@/types";
import { getNodeCounts } from "./completion";
import { normalizeDeadlineForComparison } from "./deadline";
import { comparable } from "./text-match";

// What the Calendar holds and the order of its left list (SCHEMA Key Queries, All calendar items and Left
// list; SPEC Calendar). Pure. Every screen of the Calendar takes the order from here.

export type AccountRows = { nodes: readonly Node[]; bits: readonly Bit[]; chunks: readonly Chunk[] };

/**
 * What the Calendar holds, in the order of the left list: the projects as they read from Home down, each with
 * its own after it; the open tasks, then the finished; the steps task by task.
 */
export type CalendarRows = { nodes: Node[]; bits: Bit[]; chunks: Chunk[] };

const PRIORITY_RANK = { high: 0, mid: 1, low: 2 } as const;
const priorityOf = ({ priority }: Bit) => (priority === null ? 3 : PRIORITY_RANK[priority]);

const byId = (a: { id: string }, b: { id: string }) => (a.id < b.id ? -1 : a.id > b.id ? 1 : 0);
const byCell = (a: Node | Bit, b: Node | Bit) => a.y - b.y || a.x - b.x || byId(a, b);
const isActive = (item: Node | Bit) => item.deletedAt === null && item.archivedAt === null;

/** When a deadline passes; an all-day one at the end of its day. */
const momentOf = ({ deadline, deadlineAllDay }: Node | Bit) =>
  deadline === null ? null : normalizeDeadlineForComparison(deadline, deadlineAllDay);

function groupByParent<Item extends { parentId: string | null }>(items: readonly Item[]): Map<string | null, Item[]> {
  const groups = new Map<string | null, Item[]>();
  for (const item of items) {
    const group = groups.get(item.parentId);
    if (group) group.push(item);
    else groups.set(item.parentId, [item]);
  }
  return groups;
}

/** Those with a deadline first, by its moment and equal ones by priority; the others stay as they stand. */
function byDeadline(bits: readonly Bit[]): Bit[] {
  const moments = new Map(bits.map((bit) => [bit, momentOf(bit)]));
  return bits.toSorted((a, b) => {
    const [first, second] = [moments.get(a) ?? null, moments.get(b) ?? null];
    if (first === null || second === null) return Number(first === null) - Number(second === null);
    return first - second || priorityOf(a) - priorityOf(b);
  });
}

/**
 * Only what is reached from Home through active projects: no built-in Node, no idea, and nothing under a
 * project that is on its way to Trash, which the view takes out alone until the answer. Two projects each
 * inside the other, as two moves on their way can show them, are not reached, so the walk ends.
 */
export function calendarRows({ nodes, bits, chunks }: AccountRows): CalendarRows {
  const children = groupByParent(nodes.filter((node) => isActive(node) && node.systemRole === null).toSorted(byCell));
  const projects: Node[] = [];
  const walk = (parentId: string | null) => {
    for (const node of children.get(parentId) ?? []) {
      projects.push(node);
      walk(node.id);
    }
  };
  walk(null);

  const inProject = groupByParent(bits.filter(isActive).toSorted(byCell));
  const tasks = projects.flatMap(({ id }) => inProject.get(id) ?? []);
  const ordered = [
    ...byDeadline(tasks.filter((bit) => bit.status !== "complete")),
    ...byDeadline(tasks.filter((bit) => bit.status === "complete")),
  ];
  const inTask = groupByParent(chunks.toSorted((a, b) => a.order - b.order || byId(a, b)));
  return { nodes: projects, bits: ordered, chunks: ordered.flatMap(({ id }) => inTask.get(id) ?? []) };
}

type Shown = ReadonlyMap<string, { deadline: number | null; deadlineAllDay: boolean }>;

/** The rows with the dates that tasks and steps show before they are stored. The same rows when there is none. */
export function withShown(rows: CalendarRows, tasks: Shown, steps: Shown): CalendarRows {
  if (!rows.bits.some(({ id }) => tasks.has(id)) && !rows.chunks.some(({ id }) => steps.has(id))) return rows;
  const bits = rows.bits.map((bit) => ({ ...bit, ...tasks.get(bit.id) }));
  const chunks = rows.chunks.map((chunk) => {
    const due = steps.get(chunk.id);
    return due === undefined ? chunk : { ...chunk, time: due.deadline, timeAllDay: due.deadlineAllDay };
  });
  return calendarRows({ nodes: rows.nodes, bits, chunks });
}

/** The projects right inside one, or on Home with `null`. */
export const projectsOf = (rows: CalendarRows, parentId: string | null): Node[] => rows.nodes.filter((node) => node.parentId === parentId);

/** The tasks right inside a project, those past their deadline among them and the finished last. */
export const tasksOf = (rows: CalendarRows, parentId: string): Bit[] => rows.bits.filter((bit) => bit.parentId === parentId);

export type DueItem = { item: Node | Bit; moment: number };

/** Every project and task whose deadline can pass, the earliest first, equal ones projects first. */
export function dueItems({ nodes, bits }: CalendarRows): DueItem[] {
  const counts = getNodeCounts(nodes, bits);
  const open = [...nodes.filter(({ id }) => !counts.get(id)?.allDone), ...bits.filter(({ status }) => status !== "complete")];
  return open
    .flatMap((item) => {
      const moment = momentOf(item);
      return moment === null ? [] : [{ item, moment }];
    })
    .toSorted((a, b) => a.moment - b.moment);
}

/** How many of them, from the first on, are past at `now`. */
export function countPast(due: readonly DueItem[], now: number): number {
  const next = due.findIndex(({ moment }) => moment >= now);
  return next === -1 ? due.length : next;
}

export type LeftList = {
  /** 마감지남: projects and tasks. */
  past: (Node | Bit)[];
  /** The open tasks that are not past. */
  tasks: Bit[];
  finished: Bit[];
  /** The open steps by task; a task without any has no entry. */
  steps: Map<string, Chunk[]>;
};

const byTask = (chunks: readonly Chunk[]) => groupByParent(chunks) as Map<string, Chunk[]>;

/** `pastCount` in place of the time, so that the list is made again only when it changes. */
export function leftList(rows: CalendarRows, due: readonly DueItem[], pastCount: number): LeftList {
  const past = due.slice(0, pastCount).map(({ item }) => item);
  const pastIds = new Set(past.map(({ id }) => id));
  return {
    past,
    tasks: rows.bits.filter((bit) => bit.status !== "complete" && !pastIds.has(bit.id)),
    finished: rows.bits.filter((bit) => bit.status === "complete"),
    steps: byTask(rows.chunks.filter((chunk) => chunk.status !== "complete")),
  };
}

/** Whether a title holds the text, by the launcher's rule (Text search). */
export const holdsText = ({ title }: { title: string }, query: string): boolean => comparable(title).includes(comparable(query));

/** `bits` has the task of every step found too, and `steps` only those found. */
export type FoundRows = { nodes: Node[]; bits: Bit[]; steps: Map<string, Chunk[]> };

/** What the left list's search finds, finished ones too, in the list's order; `null` when nothing is sought. */
export function searchRows(rows: CalendarRows, query: string): FoundRows | null {
  if (comparable(query) === "") return null;
  const steps = byTask(rows.chunks.filter((chunk) => holdsText(chunk, query)));
  return {
    nodes: rows.nodes.filter((node) => holdsText(node, query)),
    bits: rows.bits.filter((bit) => steps.has(bit.id) || holdsText(bit, query)),
    steps,
  };
}
