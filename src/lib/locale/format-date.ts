// The one formatter of displayed dates and times, per language (SPEC Copy and Localization "Dates
// and times"; Korean-first DECISION round ②-가 9). Its forms are the 날짜 · 숫자 resources
// (`@/lib/copy/date-number`): Korean `11월 28일`, `오후 5:00`, `오전 10시`, `2일 전 추가`, `30일 뒤`;
// English today's forms (`Nov 28`, `5:00 PM`, `Nov 18, 2026`, `Mon`, `November`, `Due Nov 15`),
// the ago forms in plain words (`5 minutes ago`; user, 2026-12-19, Task 280 Q4). Local time throughout. From Task 281 it is used in the restyled parts and the catalog,
// with the screen language (`useScreenLanguage`); today's screens keep their own formatting until
// redrawn (W5).
//
// Each `render…` joins resource pieces; given no date or count it leaves the slots as written, which
// is how `./format-date-rows` renders the table's rows from the same joins the formatter uses.

import { addYears, differenceInCalendarDays, startOfDay, subYears } from "date-fns";
import { URGENCY_NEAR_DAYS } from "@/lib/constants";
import { DATE_NUMBER_COPY, type DateNumberCopy } from "@/lib/copy/date-number";
import { countText, fill, pickCopy, type SlotValue } from "@/lib/copy/resource";
import { normalizeDeadlineForComparison } from "@/lib/utils/deadline";
import type { Language } from "./language";

type DateInput = Date | number;
type Slots = Record<string, SlotValue | undefined>;
export type Meridiem = "am" | "pm";

const COPY: Record<Language, DateNumberCopy> = {
  ko: pickCopy(DATE_NUMBER_COPY, "ko"),
  en: pickCopy(DATE_NUMBER_COPY, "en"),
};

const MINUTE_MS = 60_000;
const HOUR_MS = 60 * MINUTE_MS;

function toDate(value: DateInput): Date {
  return value instanceof Date ? value : new Date(value);
}

function hour12(date: Date): number {
  return date.getHours() % 12 === 0 ? 12 : date.getHours() % 12;
}

function minutes(date: Date): string {
  return String(date.getMinutes()).padStart(2, "0");
}

// The slots of a date, under both languages' names: Korean `{m}` `{n}` `{요일}`, English `{month}`
// `{day}` `{weekday}`; `{yyyy}` `{h}` `{mm}` in both.
function dateSlots(c: DateNumberCopy, date: Date | undefined, months: "short" | "long" = "short"): Slots {
  if (date === undefined) return {};
  const month = (months === "short" ? c.monthShort : c.monthLong)[date.getMonth()];
  const weekday = c.weekdayShort[date.getDay()];
  return {
    m: month,
    month,
    n: date.getDate(),
    day: date.getDate(),
    yyyy: date.getFullYear(),
    요일: weekday,
    weekday,
    h: hour12(date),
    mm: minutes(date),
  };
}

// ── Joins (exported for the table rows) ────────────────────────────────────────────────────────

export function renderMonthDay(language: Language, date?: Date): string {
  const c = COPY[language];
  return fill(c.monthDay, dateSlots(c, date));
}

export function renderFullDate(language: Language, date?: Date): string {
  const c = COPY[language];
  return fill(c.fullDate, dateSlots(c, date));
}

export function renderMonth(language: Language, date?: Date): string {
  const c = COPY[language];
  return fill(c.month, dateSlots(c, date, "long"));
}

export function renderYearMonth(language: Language, date?: Date): string {
  const c = COPY[language];
  return fill(c.yearMonth, dateSlots(c, date, "long"));
}

export function renderDayWeekday(language: Language, date?: Date): string {
  const c = COPY[language];
  return fill(c.dayWeekday, dateSlots(c, date));
}

export function renderWeekdayLetters(language: Language): string {
  return COPY[language].weekdayShort.join(" · ");
}

/** A 12-hour time; with no date the meridiem must be given. */
export function renderTime(language: Language, at: { date?: Date; meridiem?: Meridiem }): string {
  const c = COPY[language];
  return fill(c.time, { ...dateSlots(c, at.date), ampm: meridiemWord(c, at) });
}

export function renderHour(language: Language, at: { date?: Date; meridiem?: Meridiem }): string {
  const c = COPY[language];
  return fill(c.hour, { ...dateSlots(c, at.date), ampm: meridiemWord(c, at) });
}

function meridiemWord(c: DateNumberCopy, at: { date?: Date; meridiem?: Meridiem }): string | undefined {
  const meridiem = at.date ? (at.date.getHours() < 12 ? "am" : "pm") : at.meridiem;
  return meridiem === undefined ? undefined : c[meridiem];
}

/**
 * The time after 오늘 or 어제: Korean on the 24-hour clock (`어제 18:20`, as the table writes it),
 * English on the 12-hour clock (`Yesterday, 6:20 PM`; user, 2026-12-19, Task 280 Q5).
 */
export function renderDayClock(language: Language, date?: Date): string {
  const c = COPY[language];
  if (date === undefined) return c.dayClock;
  return language === "ko"
    ? fill(c.dayClock, { h: date.getHours(), mm: minutes(date) })
    : fill(c.dayClock, { h: hour12(date), mm: minutes(date), ampm: meridiemWord(c, { date }) });
}

export function renderDateTime(language: Language, dateText: string, timeText: string): string {
  return fill(COPY[language].dateTime, { date: dateText, time: timeText });
}

export function renderDateWeekday(language: Language, dateText: string, date?: Date): string {
  const c = COPY[language];
  const weekday = date ? c.weekdayShort[date.getDay()] : undefined;
  return fill(c.dateWeekday, { date: dateText, 요일: weekday, weekday });
}

export function renderDayWord(language: Language, word: DayWord): string {
  return COPY[language][word];
}

export type AgoUnit = "minutes" | "hours" | "days";

export function renderAgo(language: Language, unit: AgoUnit, count?: number): string {
  const c = COPY[language];
  const text = unit === "minutes" ? c.agoMinutes : unit === "hours" ? c.agoHours : c.agoDays;
  return countText(text, count);
}

export function renderAdded(language: Language, agoText: string): string {
  return fill(COPY[language].added, { ago: agoText });
}

export function renderDone(language: Language, agoText: string): string {
  return fill(COPY[language].done, { ago: agoText });
}

export function renderTogether(language: Language, first: string, second: string): string {
  return fill(COPY[language].together, { a: first, b: second });
}

export function renderInDays(language: Language, days?: number): string {
  return countText(COPY[language].inDays, days);
}

export function renderDaysLeft(language: Language, days?: number): string {
  return countText(COPY[language].daysLeft, days);
}

export function renderAgeDays(language: Language, days?: number): string {
  return countText(COPY[language].ageDays, days);
}

export function renderDueOn(language: Language, dateText: string): string {
  return fill(COPY[language].dueOn, { date: dateText });
}

export function renderDMinus(language: Language, days?: number): string {
  return fill(COPY[language].dMinus, { n: days });
}

export function renderMark(language: Language, mark: "overdue" | "dDay"): string {
  return COPY[language][mark];
}

export type NumberKey = "level" | "rowCount" | "fraction" | "progress" | "taskCount" | "stepCount" | "more" | "count";

/**
 * A count or number text: `할 일 {n}개` / `5 tasks`, `{n} / {n}` in both. A plural
 * agrees with `n`; `{n}` repeats take an array (`{ n: [2, 7] }`), and both languages use the same slot names.
 */
export function renderNumber(
  language: Language,
  key: NumberKey,
  slots: Readonly<Record<string, SlotValue | ReadonlyArray<SlotValue> | undefined>> = {},
): string {
  const text = COPY[language][key];
  if (typeof text === "string") return fill(text, slots);
  return countText(text, typeof slots.n === "number" ? slots.n : undefined);
}

// ── The formatter ─────────────────────────────────────────────────────────────────────────────

export function formatMonthDay(value: DateInput, language: Language): string {
  return renderMonthDay(language, toDate(value));
}

export function formatFullDate(value: DateInput, language: Language): string {
  return renderFullDate(language, toDate(value));
}

/** A date as it is shown beside others: a year or more away from today, either way, it names its year. */
export function formatDay(value: DateInput, now: DateInput, language: Language): string {
  const day = startOfDay(toDate(value));
  const today = startOfDay(toDate(now));
  const isFar = day >= addYears(today, 1) || day <= subYears(today, 1);
  return isFar ? formatFullDate(day, language) : formatMonthDay(day, language);
}

export function formatMonth(value: DateInput, language: Language): string {
  return renderMonth(language, toDate(value));
}

export function formatYearMonth(value: DateInput, language: Language): string {
  return renderYearMonth(language, toDate(value));
}

export function formatWeekdayShort(value: DateInput, language: Language): string {
  return COPY[language].weekdayShort[toDate(value).getDay()];
}

/** The weekday letters from Sunday. Which day a week starts on belongs to the Calendar phase. */
export function weekdayLetters(language: Language): readonly string[] {
  return COPY[language].weekdayShort;
}

export function formatDayWeekday(value: DateInput, language: Language): string {
  return renderDayWeekday(language, toDate(value));
}

export function formatDueOn(value: DateInput, language: Language): string {
  return renderDueOn(language, formatMonthDay(value, language));
}

export function formatTime(value: DateInput, language: Language): string {
  return renderTime(language, { date: toDate(value) });
}

export function formatHour(value: DateInput, language: Language): string {
  return renderHour(language, { date: toDate(value) });
}

export function formatMonthDayTime(value: DateInput, language: Language): string {
  return renderDateTime(language, formatMonthDay(value, language), formatTime(value, language));
}

export function formatFullDateTime(value: DateInput, language: Language): string {
  return renderDateTime(language, formatFullDate(value, language), formatTime(value, language));
}

export function formatDateWeekdayTime(value: DateInput, language: Language): string {
  const date = toDate(value);
  return renderDateTime(language, renderDateWeekday(language, formatMonthDay(date, language), date), formatTime(date, language));
}

export type DayWord = "today" | "tomorrow" | "yesterday";

export function formatDayWord(word: DayWord, language: Language): string {
  return renderDayWord(language, word);
}

/**
 * How long ago: minutes under an hour, hours on the same calendar day, otherwise calendar days (so
 * yesterday evening seen at noon is a day ago, as the table's `어제 18:20 · 1일 전` reads; today's
 * English helper switches at 24 hours instead). A future moment counts as now.
 */
export function formatAgo(value: DateInput, now: DateInput, language: Language): string {
  const then = toDate(value);
  const current = toDate(now);
  const elapsed = Math.max(0, current.getTime() - then.getTime());
  if (elapsed < HOUR_MS) return renderAgo(language, "minutes", Math.floor(elapsed / MINUTE_MS));
  const days = differenceInCalendarDays(current, then);
  if (days <= 0) return renderAgo(language, "hours", Math.floor(elapsed / HOUR_MS));
  return renderAgo(language, "days", days);
}

export function formatAddedAgo(value: DateInput, now: DateInput, language: Language): string {
  return renderAdded(language, formatAgo(value, now, language));
}

export function formatDoneAgo(value: DateInput, now: DateInput, language: Language): string {
  return renderDone(language, formatAgo(value, now, language));
}

/** `2분 전 완료 · 2일 전 추가` (날짜-39). */
export function formatDoneAndAdded(doneAt: DateInput, addedAt: DateInput, now: DateInput, language: Language): string {
  return renderTogether(language, formatDoneAgo(doneAt, now, language), formatAddedAgo(addedAt, now, language));
}

export function formatInDays(days: number, language: Language): string {
  return renderInDays(language, days);
}

export function formatDaysLeft(days: number, language: Language): string {
  return renderDaysLeft(language, days);
}

export function formatAgeDays(days: number, language: Language): string {
  return renderAgeDays(language, days);
}

/** `30일 뒤 · 12월 28일`: calendar days from now to the date, then the date. The caller handles 0 or fewer days. */
export function formatInDaysWithDate(value: DateInput, now: DateInput, language: Language): string {
  const days = differenceInCalendarDays(toDate(value), toDate(now));
  return renderTogether(language, formatInDays(days, language), formatMonthDay(value, language));
}

/**
 * A past moment with its age: `오늘 11:40 · 20분 전`, `어제 18:20 · 1일 전` (the 24-hour clock, as
 * the table's rows show; English `Yesterday, 6:20 PM · 1 day ago`), and `10월 29일 · 30일 전` before yesterday. A moment later than now reads as
 * today.
 */
export function formatStampWithAgo(value: DateInput, now: DateInput, language: Language): string {
  const then = toDate(value);
  const days = differenceInCalendarDays(toDate(now), then);
  const stamp =
    days <= 0
      ? renderDateTime(language, renderDayWord(language, "today"), renderDayClock(language, then))
      : days === 1
        ? renderDateTime(language, renderDayWord(language, "yesterday"), renderDayClock(language, then))
        : formatMonthDay(then, language);
  return renderTogether(language, stamp, formatAgo(then, now, language));
}

/**
 * The deadline mark: the overdue mark once the deadline has passed (as `isPastDeadline` decides:
 * an all-day deadline, stored at 00:00, passes at the end of its day), `D-DAY` for the rest of the
 * deadline's day, `D-7` to `D-1` before it, and the date from eight days on.
 */
export function formatDeadlineMark(deadline: DateInput, allDay: boolean, now: DateInput, language: Language): string {
  const c = COPY[language];
  const due = toDate(deadline);
  const current = toDate(now);
  if (normalizeDeadlineForComparison(due.getTime(), allDay) < current.getTime()) return c.overdue;
  const days = differenceInCalendarDays(due, current);
  if (days > URGENCY_NEAR_DAYS) return formatDay(due, current, language);
  return days === 0 ? c.dDay : renderDMinus(language, days);
}
