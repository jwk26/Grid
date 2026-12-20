"use client"

import * as React from "react"
import { ChevronLeftIcon, ChevronRightIcon } from "lucide-react"
import { DayPicker, getDefaultClassNames, type DayButton } from "react-day-picker"

import { useScreenLanguage } from "@/components/layout/redrawn-screen"
import {
  formatDayWord,
  formatFullDate,
  formatWeekdayShort,
  formatYearMonth,
  renderTogether,
  weekdayLetters,
} from "@/lib/locale/format-date"
import { cn } from "@/lib/utils"

// The date picker's calendar (Task 282). Its day cells and arrows are its own quiet buttons, no longer
// shadcn `ghost` buttons: a day cell is `data-slot="calendar-day"` with the vocabulary's state slots
// (`data-selected`, `data-today`, `data-dim` for a day outside the month, `data-disabled`), drawn
// from tokens in `src/app/parts.css`; the vocabulary names no part for a day cell, and the popover's
// surface name comes with its first composite user (DESIGN_TOKENS Parts). The caption, weekday heads
// and day names come from the Task 280 formatter in the screen language; the month arrows keep
// react-day-picker's English names (공통-37, 38 have no 확정).

// The calendar's layout from tokens (board `#/task/default/deadline`): a 28px header row with the
// month arrows, the weekday heads, then 36px day cells 2px apart.
const STYLES: React.ComponentProps<typeof DayPicker>["styles"] = {
  month: { display: "flex", flexDirection: "column", gap: "var(--date-month-gap)" },
  month_caption: { height: "var(--date-nav-size)" },
  month_grid: { borderCollapse: "separate", borderSpacing: "var(--day-gap)", margin: "calc(-1 * var(--day-gap))" },
  weekday: {
    width: "var(--day-size)",
    height: "var(--date-weekday-height)",
    padding: 0,
    color: "hsl(var(--muted-foreground))",
    fontSize: "var(--date-weekday-size)",
    lineHeight: "var(--date-weekday-leading)",
    fontWeight: "var(--date-weekday-weight)",
    letterSpacing: "var(--date-weekday-tracking)",
    textTransform: "var(--date-weekday-case)" as React.CSSProperties["textTransform"],
  },
  day: { width: "var(--day-size)", height: "var(--day-size)", padding: 0 },
}

function Calendar({
  className,
  classNames,
  styles,
  showOutsideDays = true,
  formatters,
  labels,
  components,
  ...props
}: React.ComponentProps<typeof DayPicker>) {
  const language = useScreenLanguage()
  const defaultClassNames = getDefaultClassNames()

  return (
    <DayPicker
      showOutsideDays={showOutsideDays}
      className={cn("w-fit", className)}
      formatters={{
        formatCaption: (month) => formatYearMonth(month, language),
        formatWeekdayName: (weekday) => weekdayLetters(language)[weekday.getDay()],
        ...formatters,
      }}
      labels={{
        labelDayButton: (date, modifiers) => {
          const name = formatFullDate(date, language)
          const day = modifiers.today ? renderTogether(language, formatDayWord("today", language), name) : name
          // Focus sits on the button, not on the cell that carries `aria-selected`, so the name says
          // it, as react-day-picker's did; "selected" has no 확정 row and stays English (finish review 1).
          return modifiers.selected ? `${day}, selected` : day
        },
        labelWeekday: (weekday) => formatWeekdayShort(weekday, language),
        labelGrid: (month) => formatYearMonth(month, language),
        ...labels,
      }}
      classNames={{
        root: cn("w-fit", defaultClassNames.root),
        months: cn("relative flex flex-col", defaultClassNames.months),
        month: cn("w-full", defaultClassNames.month),
        nav: cn("absolute inset-x-0 top-0 flex w-full items-center justify-between", defaultClassNames.nav),
        button_previous: cn(defaultClassNames.button_previous),
        button_next: cn(defaultClassNames.button_next),
        month_caption: cn("flex w-full items-center justify-center", defaultClassNames.month_caption),
        // react-day-picker gives the label no style prop in the label layout, so its type is utilities.
        caption_label: cn(
          "select-none text-(length:--date-caption-size) leading-(--date-caption-leading) font-(--date-caption-weight)",
          defaultClassNames.caption_label
        ),
        month_grid: cn(defaultClassNames.month_grid),
        weekdays: cn(defaultClassNames.weekdays),
        weekday: cn("select-none", defaultClassNames.weekday),
        week: cn(defaultClassNames.week),
        day: cn("p-0 text-center select-none", defaultClassNames.day),
        hidden: cn("invisible", defaultClassNames.hidden),
        ...classNames,
      }}
      styles={{ ...STYLES, ...styles }}
      components={{
        Root: ({ className, rootRef, ...props }) => {
          return <div data-slot="calendar" ref={rootRef} className={cn(className)} {...props} />
        },
        // The month arrows carry `data-slot="calendar-nav"`; their look is in parts.css.
        PreviousMonthButton: (props) => <button data-slot="calendar-nav" {...props} />,
        NextMonthButton: (props) => <button data-slot="calendar-nav" {...props} />,
        Chevron: ({ className, orientation, ...props }) =>
          orientation === "left" ? (
            <ChevronLeftIcon className={className} {...props} />
          ) : (
            <ChevronRightIcon className={className} {...props} />
          ),
        DayButton: CalendarDayButton,
        ...components,
      }}
      {...props}
    />
  )
}

function CalendarDayButton({
  className,
  day,
  modifiers,
  ...props
}: React.ComponentProps<typeof DayButton>) {
  const ref = React.useRef<HTMLButtonElement>(null)
  React.useEffect(() => {
    if (modifiers.focused) ref.current?.focus()
  }, [modifiers.focused])

  const on = (value: boolean | undefined) => (value ? "" : undefined)
  return (
    <button
      ref={ref}
      data-slot="calendar-day"
      data-iso={day.isoDate}
      data-selected={on(modifiers.selected)}
      data-today={on(modifiers.today)}
      data-dim={on(day.outside)}
      data-disabled={on(modifiers.disabled)}
      className={className}
      {...props}
    />
  )
}

export { Calendar, CalendarDayButton }
