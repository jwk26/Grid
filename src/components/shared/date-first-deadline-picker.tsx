"use client";

import { useRef, useState, type KeyboardEvent } from "react";
import { addDays, isSameDay, isToday, startOfDay, startOfToday } from "date-fns";
import { Calendar as CalendarIcon, Clock, X } from "lucide-react";
import { useScreenLanguage } from "@/components/layout/redrawn-screen";
import { Calendar } from "@/components/ui/calendar";
import { Input } from "@/components/ui/input";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { cn } from "@/lib/utils";
import { isImeComposing } from "@/lib/locale/composition";
import { formatDayWord, formatMonthDay, formatTime } from "@/lib/locale/format-date";

// The deadline chooser (Task 282): pills (`data-slot="deadline-pill"`, `data-selected` when on), icon
// buttons (`data-slot="deadline-icon"`) and the calendar, drawn from tokens in `src/app/parts.css`.
// Today, the date pill and the time pill come from the Task 280 formatter in the screen language.
// Without a 확정 in the copy table, these stay English: Week (공통-31's action is undecided; Task 282
// Q1), Pick date, Pick time, Hour, Minute, HH, MM, Clear deadline (공통-35).

type DeadlineValue = {
  deadline: number | null;
  deadlineAllDay: boolean;
};

interface DateFirstDeadlinePickerProps {
  value: DeadlineValue;
  onChange: (value: DeadlineValue) => void;
  onClear?: () => void;
}

const timeInputClasses =
  "w-14 text-center tabular-nums [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none";

/** The deadline popovers: the date picker's surface, wider radius than a menu (Task 282 Q5). */
const popoverClasses = "w-auto rounded-(--date-picker-radius)";

const on = (value: boolean) => (value ? "" : undefined);

function parseTimePart(value: string, max: number): number | null {
  if (!/^\d{1,2}$/.test(value)) {
    return null;
  }

  const parsed = Number.parseInt(value, 10);
  if (Number.isNaN(parsed) || parsed < 0 || parsed > max) {
    return null;
  }

  return parsed;
}

function getTimeDraft(value: DeadlineValue): { hour: string; minute: string } {
  if (value.deadline === null || value.deadlineAllDay) {
    return { hour: "", minute: "" };
  }

  const current = new Date(value.deadline);
  return {
    hour: String(current.getHours()),
    minute: current.getMinutes().toString().padStart(2, "0"),
  };
}

function getDeadlineDate(value: DeadlineValue): Date {
  if (value.deadline === null) {
    return startOfToday();
  }

  return new Date(value.deadline);
}

export function DateFirstDeadlinePicker({
  value,
  onChange,
  onClear,
}: DateFirstDeadlinePickerProps) {
  const [isDateOpen, setIsDateOpen] = useState(false);
  const [isTimeOpen, setIsTimeOpen] = useState(false);
  const [hour, setHour] = useState("");
  const [minute, setMinute] = useState("");
  const hourInputRef = useRef<HTMLInputElement>(null);
  const language = useScreenLanguage();
  const currentDate = value.deadline === null ? null : new Date(value.deadline);
  const todayDate = startOfToday();
  const weekDate = addDays(todayDate, 7);
  const isTodayShortcut = value.deadline !== null &&
    currentDate !== null &&
    isToday(currentDate);
  const isWeekShortcut = value.deadline !== null &&
    currentDate !== null &&
    isSameDay(currentDate, weekDate);
  const showDatePill = value.deadline !== null && !(isTodayShortcut || isWeekShortcut);
  const showTimePill = value.deadline !== null && !value.deadlineAllDay;
  const formattedDate = currentDate ? formatMonthDay(currentDate, language) : null;
  const formattedTime = showTimePill && currentDate ? formatTime(currentDate, language) : null;

  function applyShortcut(offsetDays: number) {
    const date = addDays(startOfToday(), offsetDays);
    onChange({
      deadline: date.getTime(),
      deadlineAllDay: true,
    });
  }

  function handleDateSelect(selected: Date | undefined) {
    if (!selected) {
      return;
    }

    onChange({
      deadline: startOfDay(selected).getTime(),
      deadlineAllDay: true,
    });
    setIsDateOpen(false);
  }

  function applyTime(nextHour: string, nextMinute: string): boolean {
    const parsedHour = parseTimePart(nextHour, 23);
    const parsedMinute = parseTimePart(nextMinute, 59);

    if (parsedHour === null || parsedMinute === null) {
      return false;
    }

    const nextDate = new Date(getDeadlineDate(value));
    nextDate.setHours(parsedHour, parsedMinute, 0, 0);
    onChange({
      deadline: nextDate.getTime(),
      deadlineAllDay: false,
    });
    return true;
  }

  function handleTimeKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key !== "Enter" || isImeComposing(event)) {
      return;
    }

    event.preventDefault();
    applyTime(hour, minute);
    setIsTimeOpen(false);
  }

  function handleTimeOpenChange(open: boolean) {
    setIsTimeOpen(open);

    if (!open) {
      return;
    }

    const draft = getTimeDraft(value);
    setHour(draft.hour);
    setMinute(draft.minute);
    queueMicrotask(() => hourInputRef.current?.focus());
  }

  return (
    <div className="flex items-center gap-1.5">
      <button
        aria-pressed={isTodayShortcut}
        data-selected={on(isTodayShortcut)}
        data-slot="deadline-pill"
        onClick={() => applyShortcut(0)}
        type="button"
      >
        {formatDayWord("today", language)}
      </button>

      <button
        aria-pressed={isWeekShortcut}
        data-selected={on(isWeekShortcut)}
        data-slot="deadline-pill"
        onClick={() => applyShortcut(7)}
        type="button"
      >
        Week
      </button>

      <Popover onOpenChange={setIsDateOpen} open={isDateOpen}>
        <PopoverTrigger asChild={true}>
          {showDatePill && formattedDate ? (
            <button data-selected="" data-slot="deadline-pill" type="button">
              {formattedDate}
            </button>
          ) : (
            <button aria-label="Pick date" data-slot="deadline-icon" type="button">
              <CalendarIcon />
            </button>
          )}
        </PopoverTrigger>
        <PopoverContent
          align="start"
          className={cn(popoverClasses, "p-(--date-picker-padding)")}
        >
          <Calendar
            mode="single"
            onSelect={handleDateSelect}
            selected={currentDate ?? undefined}
          />
        </PopoverContent>
      </Popover>

      <Popover onOpenChange={handleTimeOpenChange} open={isTimeOpen}>
        <PopoverTrigger asChild={true}>
          {showTimePill && formattedTime ? (
            <button className="tabular-nums" data-selected="" data-slot="deadline-pill" type="button">
              <Clock />
              {formattedTime}
            </button>
          ) : (
            <button aria-label="Pick time" data-slot="deadline-icon" type="button">
              <Clock />
            </button>
          )}
        </PopoverTrigger>
        <PopoverContent align="start" className={cn(popoverClasses, "p-(--date-picker-padding)")}>
          <div className="flex items-center gap-2" onKeyDown={handleTimeKeyDown}>
            <Input
              ref={hourInputRef}
              aria-label="Hour"
              autoComplete="off"
              className={timeInputClasses}
              inputMode="numeric"
              max={23}
              min={0}
              onChange={(event) => {
                const nextHour = event.target.value.slice(0, 2);
                setHour(nextHour);
                applyTime(nextHour, minute);
              }}
              placeholder="HH"
              type="number"
              value={hour}
            />
            <span className="text-sm font-medium text-muted-foreground">:</span>
            <Input
              aria-label="Minute"
              autoComplete="off"
              className={timeInputClasses}
              inputMode="numeric"
              max={59}
              min={0}
              onChange={(event) => {
                const nextMinute = event.target.value.slice(0, 2);
                setMinute(nextMinute);
                applyTime(hour, nextMinute);
              }}
              placeholder="MM"
              type="number"
              value={minute}
            />
          </div>
        </PopoverContent>
      </Popover>

      {value.deadline !== null ? (
        <button
          aria-label="Clear deadline"
          data-slot="deadline-icon"
          data-variant="danger"
          onClick={() => {
            if (onClear) {
              onClear();
              return;
            }

            onChange({ deadline: null, deadlineAllDay: false });
          }}
          type="button"
        >
          <X />
        </button>
      ) : null}
    </div>
  );
}
