import { describe, expect, it } from "vitest";
import {
  formatAddedAgo,
  formatAgeDays,
  formatAgo,
  formatDay,
  formatDeadlineMark,
  formatDateWeekdayTime,
  formatDayWeekday,
  formatDayWord,
  formatDaysLeft,
  formatDoneAgo,
  formatDoneAndAdded,
  formatDueOn,
  formatFullDate,
  formatFullDateTime,
  formatHour,
  formatInDays,
  formatInDaysWithDate,
  formatMonth,
  formatMonthDay,
  formatMonthDayTime,
  formatStampWithAgo,
  formatTime,
  formatWeekdayShort,
  formatYearMonth,
  weekdayLetters,
} from "./format-date";

// Local dates, so the expectations hold in any time zone.
const nov28_5pm = new Date(2026, 10, 28, 17, 0);
const MIN = 60_000;
const HOUR = 60 * MIN;
const DAY = 24 * HOUR;

describe("dates", () => {
  it("month and day", () => {
    expect(formatMonthDay(nov28_5pm, "ko")).toBe("11월 28일");
    expect(formatMonthDay(nov28_5pm, "en")).toBe("Nov 28");
    expect(formatMonthDay(new Date(2026, 0, 1).getTime(), "en")).toBe("Jan 1");
  });

  it("full date", () => {
    expect(formatFullDate(new Date(2026, 10, 18), "ko")).toBe("2026년 11월 18일");
    expect(formatFullDate(new Date(2026, 10, 18), "en")).toBe("Nov 18, 2026");
  });

  it("month and year-month", () => {
    expect(formatMonth(nov28_5pm, "ko")).toBe("11월");
    expect(formatMonth(nov28_5pm, "en")).toBe("November");
    expect(formatYearMonth(nov28_5pm, "ko")).toBe("2026년 11월");
    expect(formatYearMonth(nov28_5pm, "en")).toBe("November 2026");
  });

  it("weekdays from Sunday", () => {
    expect(formatWeekdayShort(nov28_5pm, "ko")).toBe("토");
    expect(formatWeekdayShort(nov28_5pm, "en")).toBe("Sat");
    expect(weekdayLetters("ko")).toEqual(["일", "월", "화", "수", "목", "금", "토"]);
    expect(weekdayLetters("en")).toEqual(["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"]);
  });

  it("day with weekday", () => {
    const mon16 = new Date(2026, 10, 16);
    expect(formatDayWeekday(mon16, "ko")).toBe("16일 (월)");
    expect(formatDayWeekday(mon16, "en")).toBe("Mon 16");
  });

  it("due date", () => {
    expect(formatDueOn(new Date(2026, 10, 15), "ko")).toBe("마감 11월 15일");
    expect(formatDueOn(new Date(2026, 10, 15), "en")).toBe("Due Nov 15");
  });
});

describe("times", () => {
  it("12-hour time with 오전/오후 before it in Korean, AM/PM after it in English", () => {
    expect(formatTime(nov28_5pm, "ko")).toBe("오후 5:00");
    expect(formatTime(nov28_5pm, "en")).toBe("5:00 PM");
    expect(formatTime(new Date(2026, 10, 28, 0, 5), "ko")).toBe("오전 12:05");
    expect(formatTime(new Date(2026, 10, 28, 0, 5), "en")).toBe("12:05 AM");
    expect(formatTime(new Date(2026, 10, 28, 12, 30), "ko")).toBe("오후 12:30");
    expect(formatTime(new Date(2026, 10, 28, 12, 30), "en")).toBe("12:30 PM");
    expect(formatTime(new Date(2026, 10, 28, 9, 7), "en")).toBe("9:07 AM");
  });

  it("hour lines", () => {
    expect(formatHour(new Date(2026, 10, 28, 10), "ko")).toBe("오전 10시");
    expect(formatHour(new Date(2026, 10, 28, 10), "en")).toBe("10 AM");
    expect(formatHour(new Date(2026, 10, 28, 15), "ko")).toBe("오후 3시");
    expect(formatHour(new Date(2026, 10, 28, 15), "en")).toBe("3 PM");
  });

  it("date with time", () => {
    const nov13_2pm = new Date(2026, 10, 13, 14, 0);
    expect(formatMonthDayTime(nov13_2pm, "ko")).toBe("11월 13일 오후 2:00");
    expect(formatMonthDayTime(nov13_2pm, "en")).toBe("Nov 13, 2:00 PM");
    const nov16_312 = new Date(2026, 10, 16, 3, 12);
    expect(formatFullDateTime(nov16_312, "ko")).toBe("2026년 11월 16일 오전 3:12");
    expect(formatFullDateTime(nov16_312, "en")).toBe("Nov 16, 2026, 3:12 AM");
    const nov14_941pm = new Date(2026, 10, 14, 21, 41);
    expect(formatDateWeekdayTime(nov14_941pm, "ko")).toBe("11월 14일 (토) 오후 9:41");
    expect(formatDateWeekdayTime(nov14_941pm, "en")).toBe("Sat, Nov 14, 9:41 PM");
  });
});

describe("relative", () => {
  const now = new Date(2026, 10, 28, 12, 0).getTime();

  it("day words", () => {
    expect(formatDayWord("today", "ko")).toBe("오늘");
    expect(formatDayWord("tomorrow", "ko")).toBe("내일");
    expect(formatDayWord("yesterday", "ko")).toBe("어제");
    expect(formatDayWord("today", "en")).toBe("Today");
    expect(formatDayWord("tomorrow", "en")).toBe("Tomorrow");
    expect(formatDayWord("yesterday", "en")).toBe("Yesterday");
  });

  it("ago: minutes under an hour, hours the same day, calendar days before", () => {
    expect(formatAgo(now - 5 * MIN, now, "ko")).toBe("5분 전");
    expect(formatAgo(now - 5 * MIN, now, "en")).toBe("5 minutes ago");
    expect(formatAgo(now - 3 * HOUR, now, "ko")).toBe("3시간 전");
    expect(formatAgo(now - 3 * HOUR, now, "en")).toBe("3 hours ago");
    expect(formatAgo(now - MIN, now, "en")).toBe("1 minute ago");
    expect(formatAgo(now - HOUR, now, "en")).toBe("1 hour ago");
    expect(formatAgo(now - DAY, now, "ko")).toBe("1일 전");
    expect(formatAgo(now - DAY, now, "en")).toBe("1 day ago");
    expect(formatAgo(now - 2 * DAY, now, "ko")).toBe("2일 전");
    expect(formatAgo(now - 2 * DAY, now, "en")).toBe("2 days ago");
    expect(formatAgo(now - 30 * DAY, now, "en")).toBe("30 days ago");
    // yesterday evening, seen at noon: a calendar day ago
    expect(formatAgo(new Date(2026, 10, 27, 18, 20).getTime(), now, "ko")).toBe("1일 전");
    // across midnight within the hour: minutes
    const justAfterMidnight = new Date(2026, 10, 28, 0, 30).getTime();
    expect(formatAgo(new Date(2026, 10, 27, 23, 50).getTime(), justAfterMidnight, "ko")).toBe("40분 전");
    // a future moment counts as now
    expect(formatAgo(now + 5 * MIN, now, "en")).toBe("0 minutes ago");
  });

  it("done and added together (날짜-39)", () => {
    expect(formatDoneAndAdded(now - 2 * MIN, now - 2 * DAY, now, "ko")).toBe("2분 전 완료 · 2일 전 추가");
    expect(formatDoneAndAdded(now - 2 * MIN, now - 2 * DAY, now, "en")).toBe("Done 2 minutes ago · Added 2 days ago");
  });

  it("added and done", () => {
    expect(formatAddedAgo(now - 2 * DAY, now, "ko")).toBe("2일 전 추가");
    expect(formatAddedAgo(now - 2 * DAY, now, "en")).toBe("Added 2 days ago");
    expect(formatDoneAgo(now - 2 * MIN, now, "ko")).toBe("2분 전 완료");
    expect(formatDoneAgo(now - 2 * MIN, now, "en")).toBe("Done 2 minutes ago");
  });

  it("days ahead, days left and age", () => {
    expect(formatInDays(30, "ko")).toBe("30일 뒤");
    expect(formatInDays(30, "en")).toBe("In 30 days");
    expect(formatInDays(1, "en")).toBe("In 1 day");
    expect(formatDaysLeft(30, "ko")).toBe("30일 남음");
    expect(formatDaysLeft(30, "en")).toBe("30 days left");
    expect(formatDaysLeft(1, "en")).toBe("1 day left");
    expect(formatAgeDays(2, "ko")).toBe("2일");
    expect(formatAgeDays(2, "en")).toBe("2 days");
    expect(formatAgeDays(1, "en")).toBe("1 day");
  });

  it("in days with the date", () => {
    const dec28 = new Date(2026, 11, 28, 9, 0).getTime();
    expect(formatInDaysWithDate(dec28, now, "ko")).toBe("30일 뒤 · 12월 28일");
    expect(formatInDaysWithDate(dec28, now, "en")).toBe("In 30 days · Dec 28");
  });

  it("a moment with its age: Korean 24-hour and English 12-hour after today and yesterday, a date before", () => {
    expect(formatStampWithAgo(new Date(2026, 10, 28, 11, 40).getTime(), now, "ko")).toBe("오늘 11:40 · 20분 전");
    expect(formatStampWithAgo(new Date(2026, 10, 28, 11, 40).getTime(), now, "en")).toBe("Today, 11:40 AM · 20 minutes ago");
    expect(formatStampWithAgo(new Date(2026, 10, 28, 9, 5).getTime(), now, "ko")).toBe("오늘 9:05 · 2시간 전");
    expect(formatStampWithAgo(new Date(2026, 10, 27, 18, 20).getTime(), now, "ko")).toBe("어제 18:20 · 1일 전");
    expect(formatStampWithAgo(new Date(2026, 10, 27, 18, 20).getTime(), now, "en")).toBe("Yesterday, 6:20 PM · 1 day ago");
    expect(formatStampWithAgo(new Date(2026, 9, 29, 8, 0).getTime(), now, "ko")).toBe("10월 29일 · 30일 전");
    expect(formatStampWithAgo(new Date(2026, 9, 29, 8, 0).getTime(), now, "en")).toBe("Oct 29 · 30 days ago");
  });

  it("deadline mark: overdue once the deadline passes, D-DAY for the rest of its day, D-n before", () => {
    const at = (d: Date) => d.getTime();
    expect(formatDeadlineMark(at(new Date(2026, 10, 28, 23, 0)), false, now, "ko")).toBe("D-DAY");
    expect(formatDeadlineMark(at(new Date(2026, 10, 28, 23, 0)), false, now, "en")).toBe("D-DAY");
    expect(formatDeadlineMark(at(new Date(2026, 10, 28, 9, 0)), false, now, "ko")).toBe("마감지남");
    expect(formatDeadlineMark(at(new Date(2026, 11, 3, 1, 0)), false, now, "ko")).toBe("D-5");
    expect(formatDeadlineMark(at(new Date(2026, 11, 3, 1, 0)), false, now, "en")).toBe("D-5");
    expect(formatDeadlineMark(at(new Date(2026, 10, 27, 23, 0)), false, now, "ko")).toBe("마감지남");
    expect(formatDeadlineMark(at(new Date(2026, 10, 27, 23, 0)), false, now, "en")).toBe("Overdue");
  });

  it("deadline mark: an all-day deadline (stored at 00:00) is D-DAY all its day and overdue the next", () => {
    const at = (d: Date) => d.getTime();
    expect(formatDeadlineMark(at(new Date(2026, 10, 28)), true, now, "ko")).toBe("D-DAY");
    expect(formatDeadlineMark(at(new Date(2026, 10, 28)), true, at(new Date(2026, 10, 28, 23, 59)), "en")).toBe("D-DAY");
    expect(formatDeadlineMark(at(new Date(2026, 11, 3)), true, now, "ko")).toBe("D-5");
    expect(formatDeadlineMark(at(new Date(2026, 10, 27)), true, now, "ko")).toBe("마감지남");
  });

  it("deadline mark: D-7 seven days before, the date from eight days on", () => {
    const at = (month: number, day: number, hour = 0, minute = 0) => new Date(2026, month, day, hour, minute).getTime();
    const morning = at(10, 28);
    const night = at(10, 28, 23, 59);
    for (const [deadline, allDay] of [[at(11, 5), true], [at(11, 5, 0, 0), false], [at(11, 5, 23, 59), false]] as const) {
      expect(formatDeadlineMark(deadline, allDay, morning, "ko")).toBe("D-7");
      expect(formatDeadlineMark(deadline, allDay, night, "en")).toBe("D-7");
    }
    for (const [deadline, allDay] of [[at(11, 6), true], [at(11, 6, 0, 0), false], [at(11, 6, 23, 59), false]] as const) {
      expect(formatDeadlineMark(deadline, allDay, morning, "ko")).toBe("12월 6일");
      expect(formatDeadlineMark(deadline, allDay, night, "en")).toBe("Dec 6");
    }
    expect(formatDeadlineMark(at(10, 29), true, night, "ko")).toBe("D-1");
  });
});

describe("formatDay (Phase 65 mi-4)", () => {
  const now = new Date(2026, 11, 27, 15).getTime();
  it.each([
    [new Date(2027, 11, 26, 23), "12월 26일", "Dec 26"],
    [new Date(2027, 11, 27), "2027년 12월 27일", "Dec 27, 2027"],
    [new Date(2028, 0, 28), "2028년 1월 28일", "Jan 28, 2028"],
    [new Date(2025, 11, 28), "12월 28일", "Dec 28"],
    [new Date(2025, 11, 27, 23), "2025년 12월 27일", "Dec 27, 2025"],
  ])("names the year from a year away on, either way: %s", (date, ko, en) => {
    expect(formatDay(date, now, "ko")).toBe(ko);
    expect(formatDay(date, now, "en")).toBe(en);
  });

  it("does so in the mark on a card too", () => {
    expect(formatDeadlineMark(new Date(2028, 0, 28), true, now, "ko")).toBe("2028년 1월 28일");
  });
});
