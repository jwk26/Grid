import { isSameDay } from "date-fns";
import { ITEM_WINDOW_COPY } from "@/lib/copy/item-window";
import { PULL_WINDOW_COPY } from "@/lib/copy/pull-window";
import { fill, pickCopy } from "@/lib/copy/resource";
import { formatDay, formatHour, formatTime, renderDateTime } from "@/lib/locale/format-date";
import type { Language } from "@/lib/locale/language";
import { particle, settleParticle } from "@/lib/locale/particles";
import type { Due } from "@/lib/utils/deadline-question";
import type { PullRow } from "@/lib/utils/pull-deadlines";

// The words of the pulling window (SPEC The pulling window). The name slots stay in the texts: a name is drawn apart.

type SetDue = PullRow["from"];
type Now = number | Date;
/** `untitled`: its title is empty in the edit window. */
export type PullKind = "project" | "task" | "untitled";

/** `after` begins with the particle that follows what is read: 16일로, 오후 1시로, 오후 3:30으로. */
export function headingWords({ kind, before, due, rows, now, language }: { kind: PullKind; before: Due; due: SetDue; rows: readonly PullRow[]; now: Now; language: Language }) {
  const copy = pickCopy(PULL_WINDOW_COPY, language);
  const [start, end] = { project: copy.projectHeading, task: copy.taskHeading, untitled: copy.untitledHeading }[kind].split(/\{(?:날짜|date)\}/);
  const staysOnDay = (at: number | null) => at !== null && isSameDay(at, due.deadline);
  const needsTime = !due.deadlineAllDay && (staysOnDay(before.deadline) || rows.some(({ from }) => staysOnDay(from.deadline)));
  const day = formatDay(due.deadline, now, language);
  const isOnTheHour = new Date(due.deadline).getMinutes() === 0;
  const date = needsTime ? renderDateTime(language, day, (isOnTheHour ? formatHour : formatTime)(due.deadline, language)) : day;
  // The minutes are digits, read as 분.
  const read = needsTime && !isOnTheHour ? "분" : date;
  return { before: start, date, after: language === "ko" ? end.replace(/^로/, particle(read, "으로/로")) : end };
}

/** One name slot: the first row's title. */
export function lateWords(rows: readonly PullRow[], language: Language): string {
  const copy = pickCopy(PULL_WINDOW_COPY, language);
  if (rows.length > 1) return fill(copy.lateMore, { n: rows.length - 1 });
  return settleParticle(copy.lateOne, rows[0]?.title ?? "");
}

/** The two dates of a row; one that stays on its day names the times. */
export function rowDates({ from, to }: Pick<PullRow, "from" | "to">, now: Now, language: Language): { from: string; to: string } {
  const isSame = isSameDay(from.deadline, to.deadline);
  const textOf = ({ deadline, deadlineAllDay }: SetDue) => {
    if (!isSame) return formatDay(deadline, now, language);
    return deadlineAllDay ? pickCopy(ITEM_WINDOW_COPY, language).allDay : formatTime(deadline, language);
  };
  return { from: textOf(from), to: textOf(to) };
}
