"use client";

// The parts catalog's Copy section (Task 280): the moved 공통 and 날짜 · 숫자 resources in the screen
// language, the formatter's forms on fixed sample moments, and the particle helper. The catalog is a
// redrawn screen, so the development language switch (state switch panel) changes it.

import type { ReactNode } from "react";
import { useScreenCopy, useScreenLanguage } from "@/components/layout/redrawn-screen";
import { COMMON_COPY, COMMON_ROWS, type CommonCopy } from "@/lib/copy/common";
import { countText } from "@/lib/copy/resource";
import {
  formatAddedAgo,
  formatAgeDays,
  formatDeadlineMark,
  formatDateWeekdayTime,
  formatDayWeekday,
  formatDayWord,
  formatDaysLeft,
  formatDoneAndAdded,
  formatDueOn,
  formatFullDate,
  formatFullDateTime,
  formatHour,
  formatInDaysWithDate,
  formatMonth,
  formatMonthDay,
  formatMonthDayTime,
  formatStampWithAgo,
  formatTime,
  formatYearMonth,
  renderNumber,
  weekdayLetters,
} from "@/lib/locale/format-date";
import { DATE_NUMBER_ROWS } from "@/lib/locale/format-date-rows";
import { quoted } from "@/lib/locale/particles";

// Fixed sample moments, so the section reads the same on every visit.
const NOW = new Date(2026, 10, 28, 12, 0).getTime();
const AT = new Date(2026, 10, 28, 17, 0);
const MIN = 60_000;
const DAY = 24 * 60 * MIN;

function rowsOf(key: keyof CommonCopy): string {
  return Object.entries(COMMON_ROWS)
    .filter(([, value]) => value === key)
    .map(([row]) => row)
    .join(", ");
}

function Block({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="mb-6">
      <h3 className="mb-2 text-[12px] font-bold" style={{ color: "hsl(var(--muted-foreground))" }}>
        {title}
      </h3>
      {children}
    </div>
  );
}

function Rows({ rows }: { rows: Array<[string, string, string?]> }) {
  return (
    <table className="w-full border-collapse text-[13.5px]">
      <tbody>
        {rows.map(([label, value, note]) => (
          <tr key={label} className="border-b" style={{ borderColor: "hsl(var(--border))" }}>
            <td className="w-64 py-1 pr-4 font-mono text-[11px]" style={{ color: "hsl(var(--muted-foreground))" }}>
              {label}
            </td>
            <td className="py-1 pr-4" data-copy-value={label}>
              {value}
            </td>
            <td className="py-1 font-mono text-[11px]" style={{ color: "hsl(var(--muted-foreground))" }}>
              {note}
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

/** The date picker's own strings that stay English until their rows get a 확정 (Task 282). */
const ENGLISH_ONLY: Array<[string, string]> = [
  ["Pick date · Pick time (no row)", "Pick date · Pick time"],
  ["Hour · Minute · HH · MM (no row)", "Hour · Minute · HH · MM"],
  ["Clear deadline (공통-35, in the create window)", "Clear deadline"],
  ["Previous / Next month (공통-37, 38; react-day-picker)", "Go to the Previous Month · Go to the Next Month"],
  ["a selected day's name suffix (no row)", ", selected"],
];

export function CopySection() {
  const language = useScreenLanguage();
  const common = useScreenCopy(COMMON_COPY);
  const l = language;

  const commonRows = (Object.keys(COMMON_COPY) as Array<keyof CommonCopy>).map((key): [string, string, string] => {
    const text = common[key];
    const counted = typeof text !== "string" || text.includes("{n}");
    return [key, counted ? `${countText(text, 1)} · ${countText(text, 4)}` : text, rowsOf(key)];
  });

  const forms: Array<[string, string]> = [
    ["formatMonthDay", formatMonthDay(AT, l)],
    ["formatFullDate", formatFullDate(AT, l)],
    ["formatMonth", formatMonth(AT, l)],
    ["formatYearMonth", formatYearMonth(AT, l)],
    ["weekdayLetters", weekdayLetters(l).join(" ")],
    ["formatDayWeekday", formatDayWeekday(new Date(2026, 10, 16), l)],
    ["formatTime", formatTime(AT, l)],
    ["formatHour", formatHour(new Date(2026, 10, 28, 10), l)],
    ["formatMonthDayTime", formatMonthDayTime(AT, l)],
    ["formatFullDateTime", formatFullDateTime(new Date(2026, 10, 16, 3, 12), l)],
    ["formatDateWeekdayTime", formatDateWeekdayTime(new Date(2026, 10, 14, 21, 41), l)],
    ["formatDueOn", formatDueOn(new Date(2026, 10, 15), l)],
    ["formatDayWord", ["today", "tomorrow", "yesterday"].map((w) => formatDayWord(w as "today", l)).join(" · ")],
    ["formatAddedAgo", formatAddedAgo(NOW - 2 * DAY, NOW, l)],
    ["formatDoneAndAdded", formatDoneAndAdded(NOW - 2 * MIN, NOW - 2 * DAY, NOW, l)],
    ["formatStampWithAgo", [NOW - 20 * MIN, new Date(2026, 10, 27, 18, 20).getTime(), NOW - 30 * DAY].map((t) => formatStampWithAgo(t, NOW, l)).join("  |  ")],
    ["formatInDaysWithDate", formatInDaysWithDate(new Date(2026, 11, 28).getTime(), NOW, l)],
    ["formatDaysLeft", `${formatDaysLeft(30, l)} · ${formatDaysLeft(1, l)}`],
    ["formatAgeDays", `${formatAgeDays(2, l)} · ${formatAgeDays(1, l)}`],
    ["formatDeadlineMark", [
      formatDeadlineMark(new Date(2026, 11, 6).getTime(), true, NOW, l),
      formatDeadlineMark(new Date(2026, 11, 3).getTime(), true, NOW, l),
      formatDeadlineMark(new Date(2026, 10, 28).getTime(), true, NOW, l),
      formatDeadlineMark(new Date(2026, 10, 28, 23).getTime(), false, NOW, l),
      formatDeadlineMark(NOW - DAY, false, NOW, l),
    ].join(" · ")],
    ["renderNumber taskCount", `${renderNumber(l, "taskCount", { n: 1 })} · ${renderNumber(l, "taskCount", { n: 5 })}`],
    ["renderNumber stepCount", `${renderNumber(l, "stepCount", { n: 1 })} · ${renderNumber(l, "stepCount", { n: 2 })}`],
    ["renderNumber rowCount", `${renderNumber(l, "rowCount", { n: 1 })} · ${renderNumber(l, "rowCount", { n: 4 })}`],
    ["renderNumber fraction", renderNumber(l, "fraction", { n: [2, 7] })],
    ["renderNumber progress", renderNumber(l, "progress", { n: [6, 6] })],
    ["renderNumber level · more · count", `${renderNumber(l, "level", { n: 1 })} · ${renderNumber(l, "more", { n: 2 })} · ${renderNumber(l, "count", { n: 7 })}`],
  ];

  const tableRows = Object.keys(DATE_NUMBER_ROWS)
    .sort((a, b) => Number(a.split("-")[1]) - Number(b.split("-")[1]))
    .map((row): [string, string] => [row, DATE_NUMBER_ROWS[row](l)]);

  const particles: Array<[string, string]> = ["캠핑", "세금 신고", "Grid", "2025", "서울"].map((name) => [
    name,
    `${quoted(name, "을/를")} · ${quoted(name, "이/가")} · ${quoted(name, "으로/로")}`,
  ]);

  return (
    <section className="mb-10" data-copy-section="" lang={language}>
      <h2 className="mb-1 text-[13px] font-bold tracking-[0.66px] uppercase" style={{ color: "hsl(var(--muted-foreground))" }}>
        Copy (Task 280)
      </h2>
      <p className="mb-4 text-[13.5px]" style={{ color: "hsl(var(--body-fg))" }} data-copy-language={language}>
        {language === "ko" ? "화면 언어: 한국어" : "Screen language: English"} · 날짜 기준 2026-11-28 12:00
      </p>
      <Block title="공통 (key · value · table rows)">
        <Rows rows={commonRows} />
      </Block>
      <Block title="날짜 · 숫자: the formatter on sample moments">
        <Rows rows={forms} />
      </Block>
      <Block title="날짜 · 숫자: each table row as its template">
        <Rows rows={tableRows} />
      </Block>
      <Block title="English in both languages: part strings without a 확정 (Task 282)">
        <Rows rows={ENGLISH_ONLY} />
      </Block>
      <Block title="Particles (Korean only)">
        <Rows rows={particles} />
      </Block>
    </section>
  );
}
