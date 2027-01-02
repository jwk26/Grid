"use client";

import { createContext, createElement, useContext, useEffect, useMemo, useState, useSyncExternalStore, type ReactNode } from "react";
import { useNow } from "@/hooks/use-now";
import { getShownTasks, subscribeShownTasks } from "@/hooks/waiting-due";
import { liveRead } from "@/lib/db/datastore";
import { getShownSteps, subscribeShownSteps } from "@/lib/step-queue";
import { itemsByDay, type CalendarItem } from "@/lib/utils/calendar-items";
import { calendarRows, countPast, dueItems, leftList, withShown, type CalendarRows, type LeftList } from "@/lib/utils/calendar-list";
import type { Bit, Node } from "@/types";

export type CalendarData = {
  /** What the Calendar shows, in the list's order; for a place and for the search. A chosen date shows before it is stored. */
  rows: CalendarRows;
  /** The same as it is stored: what a drop is judged by. */
  stored: CalendarRows;
  nodeMap: Map<string, Node>;
  bitMap: Map<string, Bit>;
  /** The colour of a project, by it and by each task and step in it. */
  colorMap: Map<string, string>;
  /** The items of every day, by `dayKey()`. */
  days: Map<string, CalendarItem[]>;
  list: LeftList;
  isLoading: boolean;
};

const NO_ROWS: CalendarRows = { nodes: [], bits: [], chunks: [] };

/** Field by field: each fetch makes every row a new object, and an optimistic change raises no version. */
function isSameRow(a: object, b: object): boolean {
  if (a === b) return true;
  const fields = Object.entries(a);
  return fields.length === Object.keys(b).length && fields.every(([field, value]) => Object.is(value, (b as Record<string, unknown>)[field]));
}
const isSameList = (a: readonly object[], b: readonly object[]) => a.length === b.length && a.every((row, index) => isSameRow(row, b[index]));
const isSame = (a: CalendarRows, b: CalendarRows) => isSameList(a.nodes, b.nodes) && isSameList(a.bits, b.bits) && isSameList(a.chunks, b.chunks);

function colorsOf({ nodes, bits, chunks }: CalendarRows): Map<string, string> {
  const colors = new Map(nodes.map(({ id, color }) => [id, color]));
  for (const { id, parentId } of [...bits, ...chunks]) {
    const color = colors.get(parentId);
    if (color !== undefined) colors.set(id, color);
  }
  return colors;
}

/** One read for the page. What it gives stays the same object until a row, or what is past, changes. */
function useCalendarRead(): CalendarData {
  const [read, setRead] = useState<CalendarRows | null>(null);

  useEffect(() => {
    const subscription = liveRead(async (dataStore) => calendarRows(await dataStore.getCalendarItems())).subscribe({
      next: (rows) => setRead((last) => (last !== null && isSame(last, rows) ? last : rows)),
      error: (error) => console.error("useCalendarData liveQuery error:", error),
    });
    return () => subscription.unsubscribe();
  }, []);

  const stored = read ?? NO_ROWS;
  const tasks = useSyncExternalStore(subscribeShownTasks, getShownTasks, getShownTasks);
  const steps = useSyncExternalStore(subscribeShownSteps, getShownSteps, getShownSteps);
  const rows = useMemo(() => withShown(stored, tasks, steps), [stored, tasks, steps]);
  const made = useMemo(
    () => ({
      nodeMap: new Map(rows.nodes.map((node) => [node.id, node])),
      bitMap: new Map(rows.bits.map((bit) => [bit.id, bit])),
      colorMap: colorsOf(rows),
      days: itemsByDay(rows),
    }),
    [rows],
  );
  const due = useMemo(() => dueItems(rows), [rows]);
  const moments = useMemo(() => due.map(({ moment }) => moment), [due]);
  const pastCount = countPast(due, useNow(moments));
  const list = useMemo(() => leftList(rows, due, pastCount), [rows, due, pastCount]);
  const isLoading = read === null;
  return useMemo(() => ({ rows, stored, ...made, list, isLoading }), [rows, stored, made, list, isLoading]);
}

const CalendarDataContext = createContext<CalendarData | null>(null);

/** Around the Calendar's left list and its days, which all read it with `useCalendarData()`. */
export function CalendarDataProvider({ children }: { children: ReactNode }) {
  return createElement(CalendarDataContext.Provider, { value: useCalendarRead() }, children);
}

export function useCalendarData(): CalendarData {
  const data = useContext(CalendarDataContext);
  if (data === null) throw new Error("useCalendarData must be used within CalendarDataProvider");
  return data;
}
