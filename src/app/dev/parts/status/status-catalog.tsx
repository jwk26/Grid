"use client";

// The loader, the date picker and the scroll part (Task 282), Default light, in the screen language.
// The calendar, the list and the time fields are held open in the date picker's own popover; the deadline row is
// shown in each state its pills allow. Each specimen names itself in `data-specimen` for the
// comparison map.

import type { ReactNode } from "react";
import { addDays, setHours, setMinutes, startOfToday } from "date-fns";
import { ChevronLeftIcon, Clock } from "lucide-react";
import { StatusIcon } from "@/components/feedback/status-icon";
import { useScreenCopy, useScreenLanguage } from "@/components/layout/redrawn-screen";
import { DateFirstDeadlinePicker } from "@/components/shared/date-first-deadline-picker";
import { Calendar } from "@/components/ui/calendar";
import { Count } from "@/components/ui/count";
import { Input } from "@/components/ui/input";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { ScrollArea } from "@/components/ui/scroll-area";
import { SuggestionRows } from "@/components/shared/suggestion-rows";
import { COMMON_COPY } from "@/lib/copy/common";
import { ITEM_WINDOW_COPY } from "@/lib/copy/item-window";
import { formatDayWord, formatMonthDay, formatTime, renderDateWeekday } from "@/lib/locale/format-date";
import { SUGGESTED_HOURS, suggestedDates } from "@/lib/utils/suggested-dates";
import { PARTS_CATALOG_MARKER } from "../catalog";
import { CatalogNav } from "../catalog-nav";

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="mb-10">
      <h2 className="mb-4 text-[18px] leading-[23.4px] font-extrabold">{title}</h2>
      {children}
    </section>
  );
}

function Caption({ children }: { children: ReactNode }) {
  return (
    <div className="mb-2 text-[11px] leading-[14px] font-bold tracking-[0.66px] uppercase" style={{ color: "hsl(var(--muted-foreground))" }}>
      {children}
    </div>
  );
}

const LOADER = { status: "pending", glyph: "loader", emphasis: false } as const;
const noop = () => {};
const forced = (state: string) => (state === "rest" ? {} : { [`data-${state}`]: "" });

/** One forced state of a date picker piece, drawn by its slot as in the app. */
function Piece({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex flex-col items-start gap-1.5">
      <span className="text-[11px] leading-[14px] font-semibold" style={{ color: "hsl(var(--muted-foreground))" }}>
        {label}
      </span>
      {children}
    </div>
  );
}

export function StatusCatalog() {
  const copy = useScreenCopy(COMMON_COPY);
  const words = useScreenCopy(ITEM_WINDOW_COPY);
  const language = useScreenLanguage();
  const today = startOfToday();
  const later = addDays(today, 3);
  const laterAt = setMinutes(setHours(later, 17), 0);
  const suggested = suggestedDates(today).map(({ word, day }) => ({
    id: word,
    label: word === "today" || word === "tomorrow" ? formatDayWord(word, language) : copy[word],
    note: renderDateWeekday(language, formatMonthDay(day, language), day),
    isChosen: word === "tomorrow",
    onPress: noop,
  }));
  const times = SUGGESTED_HOURS.map((hour) => ({ id: String(hour), label: formatTime(setHours(later, hour), language), isChosen: false, onPress: noop }));
  const rows: { state: string; value: { deadline: number | null; deadlineAllDay: boolean } }[] = [
    { state: "empty", value: { deadline: null, deadlineAllDay: false } },
    { state: "date", value: { deadline: later.getTime(), deadlineAllDay: true } },
    { state: "date-time", value: { deadline: laterAt.getTime(), deadlineAllDay: false } },
  ];

  return (
    <div className="h-screen overflow-auto" data-parts-catalog={PARTS_CATALOG_MARKER} style={{ background: "var(--page-bg)" }}>
      <div className="mx-auto max-w-[1400px] px-10 py-8">
        <h1 className="mb-1 text-[26px] leading-[33.8px] font-extrabold tracking-[-0.26px]">Parts catalog · Status</h1>
        <p className="mb-4 text-[13.5px]" style={{ color: "hsl(var(--body-fg))" }}>
          Loader, date picker and scroll — Default theme, light. The calendar, the list and the time fields are held open; the loader turns
          only after the display delay in the app and stands still under reduced motion.
        </p>
        <CatalogNav />

        <Section title="Count">
          <div className="flex gap-10 rounded-[10px] bg-[hsl(var(--sidebar-bg))] p-6">
            {[7, 15, 120].map((count) => (
              <div key={count} data-specimen={`count-${count}`}>
                <Caption>{count}</Caption>
                <div className="relative h-[var(--sidebar-button-size)] w-[var(--sidebar-button-size)] rounded-full bg-[hsl(var(--well-bg))]">
                  <Count value={count} />
                </div>
              </div>
            ))}
          </div>
        </Section>

        <Section title="Loader">
          <div className="flex flex-wrap items-end gap-10 rounded-[10px] bg-white p-6">
            {[16, 28].map((size) => (
              <div key={size} data-specimen={`loader-${size}`}>
                <Caption>inline, {size}px</Caption>
                <StatusIcon presentation={LOADER} sentence="Loading" style={{ "--status-icon-size": `${size}px` } as React.CSSProperties} />
              </div>
            ))}
            <div data-app-role="app-frame-loading" data-kind="loading" data-specimen="loader-screen">
              <Caption>loading screen (--loader-size)</Caption>
              <StatusIcon presentation={LOADER} sentence="Loading" style={{ "--status-icon-size": "var(--loader-size)" } as React.CSSProperties} />
            </div>
            <div data-specimen="loader-static">
              <Caption>reduced motion (still)</Caption>
              {/* The app's rule under prefers-reduced-motion, applied here to this specimen only. */}
              <style>{'[data-specimen="loader-static"] [data-part="loading"] svg { animation: none; }'}</style>
              <StatusIcon presentation={LOADER} sentence="Loading" style={{ "--status-icon-size": "28px" } as React.CSSProperties} />
            </div>
            <div data-specimen="status-question">
              <Caption>? and ! (unchanged)</Caption>
              <span className="flex gap-3">
                <StatusIcon presentation={{ status: "reconciling", glyph: "question", emphasis: true }} sentence="Checking" />
                <StatusIcon presentation={{ status: "problem", glyph: "exclamation", emphasis: true }} sentence="Something went wrong" />
              </span>
            </div>
          </div>
        </Section>

        <Section title="Date picker · held open">
          <div className="flex gap-10 rounded-[10px] bg-white p-6 pb-[340px]">
            <div>
              <Caption>calendar: selected, today, outside days, a disabled day</Caption>
              <Popover open>
                <PopoverTrigger asChild>
                  <button data-selected="" data-slot="deadline-pill" type="button" data-specimen="calendar-trigger">
                    {copy.dueDate}
                  </button>
                </PopoverTrigger>
                <PopoverContent
                  align="start"
                  className="w-auto rounded-(--date-picker-radius) p-(--date-picker-padding)"
                  data-specimen="calendar"
                  avoidCollisions={false}
                  onOpenAutoFocus={(event) => event.preventDefault()}
                >
                  <Calendar mode="single" selected={later} disabled={addDays(today, 1)} onSelect={noop} />
                </PopoverContent>
              </Popover>
            </div>
            <div className="ml-[260px]">
              <Caption>the list, tomorrow chosen</Caption>
              <Popover open>
                <PopoverTrigger asChild>
                  <button data-slot="deadline-pill" type="button">{words.date}</button>
                </PopoverTrigger>
                <PopoverContent
                  align="start"
                  className="w-auto rounded-(--date-picker-radius) p-(--menu-padding)"
                  data-specimen="list"
                  avoidCollisions={false}
                  onOpenAutoFocus={(event) => event.preventDefault()}
                >
                  <SuggestionRows label={words.chooseDate} rows={[...suggested, { id: "calendar", label: words.fromCalendar, onPress: noop }]} />
                </PopoverContent>
              </Popover>
            </div>
            <div className="ml-[200px]">
              <Caption>time fields, a time that is no suggested one</Caption>
              <Popover open>
                <PopoverTrigger asChild>
                  <button data-selected="" data-slot="deadline-pill" type="button">
                    <Clock />
                    {formatTime(laterAt, language)}
                  </button>
                </PopoverTrigger>
                <PopoverContent
                  align="start"
                  className="w-auto rounded-(--date-picker-radius) p-(--time-window-padding)"
                  data-specimen="time"
                  avoidCollisions={false}
                  onOpenAutoFocus={(event) => event.preventDefault()}
                >
                  <div className="flex items-center gap-2">
                    <Input aria-label="Hour" className="w-14 text-center tabular-nums" defaultValue="17" />
                    <span className="text-sm font-medium text-muted-foreground">:</span>
                    <Input aria-label="Minute" className="w-14 text-center tabular-nums" defaultValue="00" />
                  </div>
                  <SuggestionRows label={words.time} rows={times} />
                </PopoverContent>
              </Popover>
            </div>
          </div>
        </Section>

        <Section title="Date picker · pieces by state (hot is the pointer, focus the keyboard)">
          <div className="flex flex-col gap-6 rounded-[10px] bg-white p-6">
            <div className="flex flex-wrap gap-5" data-specimen="day-states">
              {["rest", "hot", "focus"].map((state) => (
                <Piece key={state} label={`day · ${state}`}>
                  <button data-slot="calendar-day" type="button" {...forced(state)}>14</button>
                </Piece>
              ))}
              <Piece label="today"><button data-slot="calendar-day" data-today="" type="button">20</button></Piece>
              <Piece label="selected"><button data-slot="calendar-day" data-selected="" type="button">23</button></Piece>
              <Piece label="outside the month"><button data-slot="calendar-day" data-dim="" type="button">1</button></Piece>
              <Piece label="selected, next month"><button data-slot="calendar-day" data-dim="" data-selected="" type="button">2</button></Piece>
              <Piece label="disabled"><button data-slot="calendar-day" data-disabled="" type="button">21</button></Piece>
              {["rest", "hot", "focus"].map((state) => (
                <Piece key={state} label={`month arrow · ${state}`}>
                  <button aria-label="Previous month" data-slot="calendar-nav" type="button" {...forced(state)}>
                    <ChevronLeftIcon />
                  </button>
                </Piece>
              ))}
              <Piece label="month arrow · unavailable">
                <button aria-disabled="true" aria-label="Previous month" data-slot="calendar-nav" tabIndex={-1} type="button">
                  <ChevronLeftIcon />
                </button>
              </Piece>
            </div>
            <div className="flex flex-wrap gap-5" data-specimen="pill-states">
              {["rest", "hot", "focus"].map((state) => (
                <Piece key={state} label={`pill · ${state}`}>
                  <button data-slot="deadline-pill" type="button" {...forced(state)}>{words.date}</button>
                </Piece>
              ))}
              <Piece label="pill · on"><button data-selected="" data-slot="deadline-pill" type="button">{formatMonthDay(later, language)}</button></Piece>
              <Piece label="pill · popover open"><button data-selected="" data-slot="deadline-pill" data-state="open" type="button">{formatMonthDay(later, language)}</button></Piece>
            </div>
          </div>
        </Section>

        <Section title="Date picker · the deadline row by state">
          <div className="flex flex-col gap-4 rounded-[10px] bg-white p-6">
            {rows.map(({ state, value }) => (
              <div key={state} data-specimen={`deadline-${state}`}>
                <Caption>{state}</Caption>
                <DateFirstDeadlinePicker value={value} onChange={noop} />
              </div>
            ))}
          </div>
        </Section>

        <Section title="Scroll (the thumb always shown here; in the app it shows on hover and while scrolling)">
          <div className="rounded-[10px] bg-white p-6">
            <ScrollArea className="h-48 w-[420px] rounded-[7px] border" data-specimen="scroll" type="always">
              <ul className="p-3 text-[13.5px]">
                {Array.from({ length: 24 }, (_, index) => (
                  <li key={index} className="py-1.5">
                    {copy.addStep.replace("…", "")} {index + 1}
                  </li>
                ))}
              </ul>
            </ScrollArea>
          </div>
        </Section>
      </div>
    </div>
  );
}
