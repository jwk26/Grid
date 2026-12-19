// Every moved row of the copy table's 날짜 · 숫자 group, rendered from the resource pieces through
// the formatter's own joins with no values, so each reads as the table writes it. The copy-table test
// compares each rendering with the row's 확정 (Korean) and 영문 확정 (English); the slot names inside
// `{…}` only document the meaning and are not compared.

import type { Language } from "./language";
import {
  renderAdded,
  renderAgeDays,
  renderAgo,
  renderDateTime,
  renderDateWeekday,
  renderDayClock,
  renderDayWeekday,
  renderDayWord,
  renderDaysLeft,
  renderDMinus,
  renderDone,
  renderDueOn,
  renderFullDate,
  renderHour,
  renderInDays,
  renderMark,
  renderMonth,
  renderMonthDay,
  renderNumber,
  renderTime,
    renderTogether,
  renderWeekdayLetters,
  renderYearMonth,
} from "./format-date";

type Row = (language: Language) => string;

const today = (l: Language) => renderDateTime(l, renderDayWord(l, "today"), renderDayClock(l));
const yesterday = (l: Language) => renderDateTime(l, renderDayWord(l, "yesterday"), renderDayClock(l));

export const DATE_NUMBER_ROWS: Readonly<Record<string, Row>> = {
  "날짜-1": (l) => renderMonthDay(l),
  "날짜-2": (l) => renderDMinus(l),
  "날짜-3": (l) => renderMark(l, "overdue"),
  "날짜-4": (l) => renderMark(l, "dDay"),
  "날짜-5": (l) => renderAdded(l, renderAgo(l, "days")),
  "날짜-6": (l) => renderAgeDays(l),
  "날짜-7": (l) => renderDayWord(l, "today"),
  "날짜-8": (l) => renderDaysLeft(l),
  "날짜-9": (l) => renderTogether(l, renderInDays(l), renderMonthDay(l)),
  "날짜-10": (l) => renderNumber(l, "rowCount"),
  "날짜-11": (l) => renderDayWord(l, "tomorrow"),
  "날짜-12": (l) => renderMark(l, "overdue"),
  "날짜-13": (l) => renderWeekdayLetters(l),
  "날짜-14": (l) => renderMark(l, "overdue"),
  "날짜-15": (l) => renderMonth(l),
  "날짜-16": (l) => renderHour(l, { meridiem: "am" }),
  "날짜-17": (l) => renderHour(l, { meridiem: "pm" }),
  "날짜-18": (l) => renderTime(l, { meridiem: "pm" }),
  "날짜-19": (l) => renderTogether(l, renderMonthDay(l), renderAgo(l, "days")),
  "날짜-20": (l) => renderTogether(l, today(l), renderAgo(l, "hours")),
  "날짜-21": (l) => renderNumber(l, "level"),
  "날짜-22": (l) => renderDateTime(l, renderMonthDay(l), renderTime(l, { meridiem: "pm" })),
  "날짜-23": (l) => renderNumber(l, "fraction"),
  "날짜-24": (l) => renderNumber(l, "taskCount"),
  "날짜-25": (l) => renderTogether(l, yesterday(l), renderAgo(l, "days")),
  "날짜-26": (l) => renderDayWord(l, "today"),
  "날짜-27": (l) => renderNumber(l, "stepCount"),
  "날짜-28": (l) => renderMonthDay(l),
  "날짜-29": (l) => renderYearMonth(l),
  "날짜-30": (l) => renderNumber(l, "more"),
  "날짜-31": (l) => renderTogether(l, today(l), renderAgo(l, "hours")),
  "날짜-32": (l) => renderNumber(l, "rowCount"),
  // Two pieces drawn apart on the board (the date, a ✓ icon, the progress); the table's 확정 holds
  // them run together, so the row reads as their concatenation (user, 2026-12-19, Task 280 Q2).
  "날짜-33": (l) => renderMonthDay(l) + renderNumber(l, "progress"),
  "날짜-34": (l) => renderFullDate(l),
  "날짜-35": (l) => renderDateTime(l, renderMonthDay(l), renderTime(l, { meridiem: "am" })),
  "날짜-36": (l) => renderDayWeekday(l),
  "날짜-37": (l) => renderNumber(l, "count"),
  "날짜-38": (l) => renderDueOn(l, renderMonthDay(l)),
  "날짜-39": (l) => renderTogether(l, renderDone(l, renderAgo(l, "minutes")), renderAdded(l, renderAgo(l, "days"))),
  "날짜-40": (l) => renderDateTime(l, renderFullDate(l), renderTime(l, { meridiem: "am" })),
  "날짜-41": (l) => renderNumber(l, "stepCount"),
  "날짜-42": (l) => renderDateTime(l, renderDateWeekday(l, renderMonthDay(l)), renderTime(l, { meridiem: "am" })),
  "날짜-43": (l) => renderTogether(l, today(l), renderAgo(l, "minutes")),
};
