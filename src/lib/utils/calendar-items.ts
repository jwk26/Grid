import { addDays, eachDayOfInterval, endOfMonth, endOfWeek, format, isSameDay, isSameMonth, startOfDay, startOfMonth, startOfWeek } from "date-fns";
import type { Bit, Chunk, Node } from "@/types";
import type { CalendarRows } from "./calendar-list";

// The days of the Calendar: what each holds, and which ones a week and a month draw (SPEC Calendar). Pure.

export type CalendarItem = Node | Bit | Chunk;

const WEEK = { weekStartsOn: 0 } as const;

export const dayKey = (time: Date | number): string => format(time, "yyyy-MM-dd");

const dueOf = (item: CalendarItem) =>
  "deadline" in item ? { time: item.deadline, isAllDay: item.deadlineAllDay } : { time: item.time, isAllDay: item.timeAllDay };

/**
 * The items of every day, by `dayKey()`: what has no time first, then by time; equal ones projects, tasks,
 * steps, and each of these in the order of the left list, which is the order of the rows.
 */
export function itemsByDay({ nodes, bits, chunks }: CalendarRows): Map<string, CalendarItem[]> {
  const dated = [...nodes, ...bits, ...chunks].flatMap((item) => {
    const { time, isAllDay } = dueOf(item);
    return time === null ? [] : [{ item, time, at: isAllDay ? -Infinity : time }];
  });
  const days = new Map<string, CalendarItem[]>();
  // Two without a time are equal: -Infinity less itself is no number.
  for (const { item, time } of dated.toSorted((a, b) => (a.at === b.at ? 0 : a.at - b.at))) {
    const key = dayKey(time);
    const day = days.get(key);
    if (day) day.push(item);
    else days.set(key, [item]);
  }
  return days;
}

/** The Sunday a week begins with. */
export const weekStartOf = (time: Date | number): Date => startOfWeek(time, WEEK);

/** Each from its own first moment: a Sunday without a midnight, where the clock jumps then, begins at 01:00 alone. */
export const weekDays = (weekStart: Date): Date[] => Array.from({ length: 7 }, (_, index) => startOfDay(addDays(weekStart, index)));

/** Whole weeks: the days of the neighbouring months that complete the first and the last one too. */
export const monthDays = (month: Date): Date[] =>
  eachDayOfInterval({ start: weekStartOf(startOfMonth(month)), end: endOfWeek(endOfMonth(month), WEEK) });

/** The month that a week lies in, or the two. */
export function monthsOfWeek(weekStart: Date): Date[] {
  const [first, last] = [startOfMonth(weekStart), startOfMonth(addDays(weekStart, 6))];
  return isSameMonth(first, last) ? [first] : [first, last];
}

/** The week and the month between which the view was changed last. */
export type ViewPair = { week: Date; month: Date };

/** The month to show after a week: the one it was opened from while it was not turned, else the one with most of its days. */
export const monthAfterWeek = (week: Date, last: ViewPair | null): Date =>
  last !== null && isSameDay(week, last.week) ? last.month : startOfMonth(addDays(week, 3));

/** The week to show after a month: the one looked at before while the month is the same, else today's or the first. */
export function weekAfterMonth(month: Date, last: ViewPair | null, now: Date | number): Date {
  if (last !== null && isSameMonth(month, last.month)) return last.week;
  return weekStartOf(isSameMonth(month, now) ? now : startOfMonth(month));
}
