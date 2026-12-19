// The 날짜 · 숫자 group of the copy table (`2026-11-17-korean-first/copy/ko-copy.tsv`), moved in
// Phase 57 Task 280. The date and time formatter (`@/lib/locale/format-date`) is its one reader for
// dates; counts are read through `countText`. The values are pieces the formatter joins (a date, a
// time, "{a} · {b}"), so a table row is a piece or a join of pieces: `@/lib/locale/format-date-rows`
// renders every moved row from these pieces through the formatter's own joins, and the copy-table
// test checks each rendering against the row's 확정 and 영문 확정. Slots are filled by name, so each
// language keeps its own word order. English is written from the Korean's meaning, in today's
// English forms where one exists (`Nov 28`, `5:00 PM`, `Nov 18, 2026`, `Mon`, `November`,
// `Due Nov 15`); the ago forms in plain words (`5 minutes ago`) and the time after Today on the
// 12-hour clock (user, 2026-12-19, Task 280 Q4–Q5).

import { defineCopy, type CopyText } from "./resource";

export interface DateNumberCopy {
  /** The month in a short date: Korean the number, English the short name. */
  monthShort: readonly string[];
  /** The month on its own (날짜-15, 29): Korean the number, English the full name. */
  monthLong: readonly string[];
  /** Weekdays from Sunday (날짜-13; 날짜-36, 42 use one). Which day a week starts on belongs to the Calendar phase. */
  weekdayShort: readonly string[];
  am: string;
  pm: string;
  /** 날짜-1, 날짜-28, and the date of 날짜-33. */
  monthDay: string;
  /** 날짜-34. */
  fullDate: string;
  /** 날짜-18 (and the time of 날짜-22, 35, 40, 42). */
  time: string;
  /** The time after 오늘 or 어제 (날짜-20, 25, 31, 43): Korean on the 24-hour clock as the table writes it, English on the 12-hour clock (user, 2026-12-19, Task 280 Q5). */
  dayClock: string;
  /** 날짜-16, 날짜-17. */
  hour: string;
  /** A date or day word followed by a time (날짜-20, 22, 25, 31, 35, 40, 42, 43). */
  dateTime: string;
  /** A date with its weekday (날짜-42). */
  dateWeekday: string;
  /** 날짜-36. */
  dayWeekday: string;
  /** 날짜-15. */
  month: string;
  /** 날짜-29. */
  yearMonth: string;
  /** 날짜-7, 날짜-26. */
  today: string;
  /** 날짜-11. */
  tomorrow: string;
  /** 날짜-25. */
  yesterday: string;
  agoMinutes: CopyText;
  agoHours: CopyText;
  agoDays: CopyText;
  /** 날짜-5 (and 날짜-39). */
  added: string;
  /** 날짜-39. */
  done: string;
  /** Two texts shown together (날짜-9, 19, 20, 25, 31, 39, 43). */
  together: string;
  /** 날짜-9. */
  inDays: CopyText;
  /** 날짜-8. */
  daysLeft: CopyText;
  /** 날짜-6. */
  ageDays: CopyText;
  /** 날짜-2. */
  dMinus: string;
  /** 날짜-4. */
  dDay: string;
  /** 날짜-3, 날짜-12, 날짜-14. */
  overdue: string;
  /** 날짜-38. */
  dueOn: string;
  /** 날짜-21. */
  level: string;
  /** 날짜-10, 날짜-32. */
  rowCount: CopyText;
  /** 날짜-23. */
  fraction: string;
  /** The progress of 날짜-33. */
  progress: string;
  /** 날짜-24. */
  taskCount: CopyText;
  /** 날짜-27, 날짜-41. */
  stepCount: CopyText;
  /** 날짜-30. */
  more: string;
  /** 날짜-37. */
  count: string;
}

const MONTH_NUMBERS = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "10", "11", "12"] as const;

export const DATE_NUMBER_COPY = defineCopy<DateNumberCopy>({
  monthShort: {
    ko: MONTH_NUMBERS,
    en: ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"],
  },
  monthLong: {
    ko: MONTH_NUMBERS,
    en: [
      "January",
      "February",
      "March",
      "April",
      "May",
      "June",
      "July",
      "August",
      "September",
      "October",
      "November",
      "December",
    ],
  },
  weekdayShort: {
    ko: ["일", "월", "화", "수", "목", "금", "토"],
    en: ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"],
  },
  am: { ko: "오전", en: "AM" },
  pm: { ko: "오후", en: "PM" },
  monthDay: { ko: "{m}월 {n}일", en: "{month} {day}" },
  fullDate: { ko: "{yyyy}년 {m}월 {n}일", en: "{month} {day}, {yyyy}" },
  time: { ko: "{ampm} {h}:{mm}", en: "{h}:{mm} {ampm}" },
  dayClock: { ko: "{h}:{mm}", en: "{h}:{mm} {ampm}" },
  hour: { ko: "{ampm} {h}시", en: "{h} {ampm}" },
  dateTime: { ko: "{date} {time}", en: "{date}, {time}" },
  dateWeekday: { ko: "{date} ({요일})", en: "{weekday}, {date}" },
  dayWeekday: { ko: "{n}일 ({요일})", en: "{weekday} {day}" },
  month: { ko: "{m}월", en: "{month}" },
  yearMonth: { ko: "{yyyy}년 {m}월", en: "{month} {yyyy}" },
  today: { ko: "오늘", en: "Today" },
  tomorrow: { ko: "내일", en: "Tomorrow" },
  yesterday: { ko: "어제", en: "Yesterday" },
  agoMinutes: { ko: "{n}분 전", en: { one: "1 minute ago", other: "{n} minutes ago" } },
  agoHours: { ko: "{n}시간 전", en: { one: "1 hour ago", other: "{n} hours ago" } },
  agoDays: { ko: "{n}일 전", en: { one: "1 day ago", other: "{n} days ago" } },
  added: { ko: "{ago} 추가", en: "Added {ago}" },
  done: { ko: "{ago} 완료", en: "Done {ago}" },
  together: { ko: "{a} · {b}", en: "{a} · {b}" },
  inDays: { ko: "{n}일 뒤", en: { one: "In 1 day", other: "In {n} days" } },
  daysLeft: { ko: "{n}일 남음", en: { one: "1 day left", other: "{n} days left" } },
  ageDays: { ko: "{n}일", en: { one: "1 day", other: "{n} days" } },
  dMinus: { ko: "D-{n}", en: "D-{n}" },
  dDay: { ko: "D-DAY", en: "D-DAY" },
  overdue: { ko: "마감지남", en: "Overdue" },
  dueOn: { ko: "마감 {date}", en: "Due {date}" },
  level: { ko: "{n}층", en: "Level {n}" },
  rowCount: { ko: "줄 {n}개", en: { one: "1 row", other: "{n} rows" } },
  fraction: { ko: "{n} / {n}", en: "{n} / {n}" },
  progress: { ko: "{n}/{n}", en: "{n}/{n}" },
  taskCount: { ko: "할 일 {n}개", en: { one: "1 task", other: "{n} tasks" } },
  stepCount: { ko: "단계 {n}개", en: { one: "1 step", other: "{n} steps" } },
  more: { ko: "+{n}", en: "+{n}" },
  count: { ko: "{n}개", en: "{n}" },
});
