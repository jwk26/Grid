"use client";

import { useEffect, useRef, useState, type FocusEvent, type KeyboardEvent, type ReactNode, type RefObject } from "react";
import { addDays, isSameDay, isToday, startOfDay, startOfToday } from "date-fns";
import { Calendar as CalendarIcon, Clock, X } from "lucide-react";
import { useScreenLanguage } from "@/components/layout/redrawn-screen";
import { Calendar } from "@/components/ui/calendar";
import { Input } from "@/components/ui/input";
import { dropKeyRepeats } from "@/components/ui/menu-part";
import { calendarPlace, type CalendarPlace } from "@/components/shared/date-picker-place";
import { giveBackToTrigger, Popover, PopoverAnchor, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { cn } from "@/lib/utils";
import { COMMON_COPY } from "@/lib/copy/common";
import { ITEM_WINDOW_COPY } from "@/lib/copy/item-window";
import { pickCopy } from "@/lib/copy/resource";
import { isImeComposing } from "@/lib/locale/composition";
import { formatDayWord, formatMonthDay, formatTime } from "@/lib/locale/format-date";

// The deadline chooser (Task 282): pills (`data-slot="deadline-pill"`, `data-selected` when on), icon
// buttons (`data-slot="deadline-icon"`) and the calendar, drawn from tokens in `src/app/parts.css`.
// Today, the date pill and the time pill come from the Task 280 formatter in the screen language.
// The create window's form (`variant="window"`; SPEC Create and edit windows, Deadline) has the date button with
// its word, the time only once there is a date, and a way to clear the time alone; its names are the copy table's.
// Elsewhere these stay English until the screen's phase: Pick date, Pick time, Hour, Minute, Clear deadline.

type DeadlineValue = {
  deadline: number | null;
  deadlineAllDay: boolean;
};

interface DateFirstDeadlinePickerProps {
  value: DeadlineValue;
  /** `isTyping`: a digit of a time, not a finished choice. */
  onChange: (value: DeadlineValue, isTyping?: boolean) => void;
  onClear?: () => void;
  /** The window: a time is given to `onChange` as it is typed, and this hears once that its small window closed. */
  onTimeDone?: (before: DeadlineValue) => void;
  variant?: "window";
  readOnly?: boolean;
}

const timeInputClasses =
  "w-14 text-center tabular-nums [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none";

/** The deadline popovers: the date picker's surface, wider radius than a menu (Task 282 Q5). */
const popoverClasses = "w-auto rounded-(--date-picker-radius)";

/** Held on, the key that chose a day would press what gets the focus: the button, which opens it again. */
const dropAnswerRepeats = (event: KeyboardEvent) => dropKeyRepeats(event, (key) => key === "Enter" || key === " " || key === "Escape");

/** The window's time fields take digits alone. */
const digitsOf = (text: string) => text.replace(/\D/g, "").slice(0, 2);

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

/** The window: another day keeps the time that was given. */
function onDay(day: Date, { deadline, deadlineAllDay }: DeadlineValue): DeadlineValue {
  if (deadline === null || deadlineAllDay) return { deadline: startOfDay(day).getTime(), deadlineAllDay: true };
  const time = new Date(deadline);
  return { deadline: new Date(day).setHours(time.getHours(), time.getMinutes(), 0, 0), deadlineAllDay: false };
}

const ownerOf = (button: HTMLElement | null) => button?.closest<HTMLElement>('[data-surface="dialog"]') ?? null;

/**
 * The calendar's place and what it hangs on: its button or, beside the window, that one's edge. The library asks
 * for the box again only when it gets another anchor, so each placing makes one.
 */
const placedAt = (place: CalendarPlace, buttonRef: RefObject<HTMLButtonElement | null>) => ({
  place,
  anchor: {
    current: {
      getBoundingClientRect: () => {
        const button = buttonRef.current?.getBoundingClientRect() ?? new DOMRect();
        const owner = place.isBeside ? ownerOf(buttonRef.current)?.getBoundingClientRect() : undefined;
        return owner === undefined ? button : new DOMRect(owner.right, place.top, 0, 0);
      },
    },
  },
});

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

/** The window's date or time: its button and, once it holds a value, the `×` that clears that value alone. */
function Chip({ clearLabel, onClear, children }: { clearLabel: string; onClear: (() => void) | null; children: ReactNode }) {
  return (
    <span data-slot="deadline-chip">
      {children}
      {onClear === null ? null : (
        <button aria-label={clearLabel} data-slot="deadline-clear" onClick={onClear} onKeyDown={dropAnswerRepeats} type="button">
          <X aria-hidden="true" />
        </button>
      )}
    </span>
  );
}

export function DateFirstDeadlinePicker({
  value,
  onChange,
  onClear,
  onTimeDone,
  variant,
  readOnly = false,
}: DateFirstDeadlinePickerProps) {
  const [isDateOpen, setIsDateOpen] = useState(false);
  const [isTimeOpen, setIsTimeOpen] = useState(false);
  const [hour, setHour] = useState("");
  const [minute, setMinute] = useState("");
  const [beforeTime, setBeforeTime] = useState(value);
  const dateButtonRef = useRef<HTMLButtonElement>(null);
  const timeButtonRef = useRef<HTMLButtonElement>(null);
  const [placed, setPlaced] = useState<ReturnType<typeof placedAt> | null>(null);
  const hourInputRef = useRef<HTMLInputElement>(null);
  const language = useScreenLanguage();
  const common = pickCopy(COMMON_COPY, language);
  const copy = pickCopy(ITEM_WINDOW_COPY, language);
  const isWindow = variant === "window";
  function placeCalendar() {
    const button = dateButtonRef.current;
    const owner = ownerOf(button);
    if (button && owner) {
      const view = { width: window.innerWidth, height: window.innerHeight };
      setPlaced(placedAt(calendarPlace(button.getBoundingClientRect(), owner.getBoundingClientRect(), view), dateButtonRef));
    }
  }
  function handleDateOpenChange(open: boolean) {
    if (open && readOnly) return;
    if (open && isWindow) placeCalendar();
    setIsDateOpen(open);
  }
  // The button can move under an open calendar: the task window folds its title after the press that left it. At its
  // greatest height the window keeps its size then and only its parts change.
  useEffect(() => {
    const button = dateButtonRef.current;
    const owner = ownerOf(button);
    if (!isDateOpen || !isWindow || button === null || owner === null) return;
    let { top } = button.getBoundingClientRect();
    const observer = new ResizeObserver(() => {
      const now = button.getBoundingClientRect().top;
      if (now === top) return;
      top = now;
      placeCalendar();
    });
    for (const part of [owner, ...owner.children]) observer.observe(part);
    return () => observer.disconnect();
  }, [isDateOpen, isWindow]);
  const currentDate = value.deadline === null ? null : new Date(value.deadline);
  const todayDate = startOfToday();
  const weekDate = addDays(todayDate, 7);
  const isTodayShortcut = value.deadline !== null &&
    currentDate !== null &&
    isToday(currentDate);
  const isWeekShortcut = value.deadline !== null &&
    currentDate !== null &&
    isSameDay(currentDate, weekDate);
  // The window always shows the date it holds, since the `×` that clears it stands on it.
  const showDatePill = value.deadline !== null && (isWindow || !(isTodayShortcut || isWeekShortcut));
  const showTimePill = value.deadline !== null && !value.deadlineAllDay;
  const formattedDate = currentDate ? formatMonthDay(currentDate, language) : null;
  const formattedTime = showTimePill && currentDate ? formatTime(currentDate, language) : null;

  function applyShortcut(offsetDays: number) {
    const date = addDays(startOfToday(), offsetDays);
    onChange(isWindow ? onDay(date, value) : { deadline: date.getTime(), deadlineAllDay: true });
  }

  function handleDateSelect(selected: Date | undefined) {
    if (!selected) {
      // The chosen day pressed again.
      if (isWindow) setIsDateOpen(false);
      return;
    }

    onChange(isWindow ? onDay(selected, value) : { deadline: startOfDay(selected).getTime(), deadlineAllDay: true });
    setIsDateOpen(false);
  }

  /** The window's time: the fields always say what stands. Without an hour there is none; one alone is on the hour. */
  function typeTime(nextHour: string, nextMinute: string) {
    if (readOnly) return;
    const isTime = nextHour !== "";
    const minutes = isTime ? nextMinute : "";
    // What would be no time is not taken, nor a minute before its hour.
    if (Number(nextHour) > 23 || Number(minutes) > 59) return;
    setHour(nextHour);
    setMinute(minutes);
    const day = getDeadlineDate(value);
    const deadline = isTime ? new Date(day).setHours(Number(nextHour), Number(minutes), 0, 0) : startOfDay(day).getTime();
    if (deadline !== value.deadline || value.deadlineAllDay === isTime) onChange({ deadline, deadlineAllDay: !isTime }, true);
  }
  function closeTime() {
    if (!isTimeOpen) return;
    setIsTimeOpen(false);
    onTimeDone?.(beforeTime);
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

  // The window's two: the `×` goes with what it clears, so the button beside it gets the focus.
  function clearDate() {
    if (readOnly) return;
    dateButtonRef.current?.focus({ preventScroll: true });
    onChange({ deadline: null, deadlineAllDay: false });
  }

  /** The date stays, all day again. */
  function clearTime() {
    if (readOnly) return;
    timeButtonRef.current?.focus({ preventScroll: true });
    onChange({ deadline: startOfDay(getDeadlineDate(value)).getTime(), deadlineAllDay: true });
    closeTime();
  }

  function handleTimeKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key !== "Enter" || isImeComposing(event)) {
      return;
    }

    event.preventDefault();
    if (isWindow) return closeTime();
    applyTime(hour, minute);
    setIsTimeOpen(false);
  }

  function handleTimeOpenChange(open: boolean) {
    if (open && readOnly) return;
    if (!open) return closeTime();
    setIsTimeOpen(true);
    setBeforeTime(value);

    const draft = getTimeDraft(value);
    setHour(draft.hour);
    setMinute(draft.minute);
    queueMicrotask(() => hourInputRef.current?.focus());
  }

  /** The window: typing takes the place of what stands there. */
  const selectAll = isWindow ? (event: FocusEvent<HTMLInputElement>) => event.currentTarget.select() : undefined;
  const timeInputType = isWindow ? "text" : "number";

  const dateTrigger = (
    <PopoverTrigger asChild={true}>
      {showDatePill && formattedDate ? (
        <button ref={dateButtonRef} data-selected="" data-slot="deadline-pill" type="button">
          {formattedDate}
        </button>
      ) : isWindow ? (
        <button ref={dateButtonRef} data-slot="deadline-pill" type="button">
          <CalendarIcon aria-hidden="true" />
          {copy.date}
        </button>
      ) : (
        <button aria-label="Pick date" data-slot="deadline-icon" type="button">
          <CalendarIcon />
        </button>
      )}
    </PopoverTrigger>
  );
  const timeTrigger = (
    <PopoverTrigger asChild={true}>
      {showTimePill && formattedTime ? (
        <button ref={timeButtonRef} className="tabular-nums" data-selected="" data-slot="deadline-pill" type="button">
          <Clock />
          {formattedTime}
        </button>
      ) : isWindow ? (
        <button ref={timeButtonRef} data-slot="deadline-pill" type="button">
          <Clock aria-hidden="true" />
          {copy.time}
        </button>
      ) : (
        <button aria-label="Pick time" data-slot="deadline-icon" type="button">
          <Clock />
        </button>
      )}
    </PopoverTrigger>
  );

  return (
    <div className="flex items-center gap-1.5">
      <button
        aria-pressed={isTodayShortcut}
        data-selected={on(isTodayShortcut)}
        data-slot="deadline-pill"
        onClick={() => applyShortcut(0)}
        onKeyDown={isWindow ? dropAnswerRepeats : undefined}
        type="button"
      >
        {formatDayWord("today", language)}
      </button>

      <button
        aria-pressed={isWeekShortcut}
        data-selected={on(isWeekShortcut)}
        data-slot="deadline-pill"
        onClick={() => applyShortcut(7)}
        onKeyDown={isWindow ? dropAnswerRepeats : undefined}
        type="button"
      >
        {common.inAWeek}
      </button>

      <Popover onOpenChange={handleDateOpenChange} open={isDateOpen}>
        {isWindow ? (
          <Chip clearLabel={common.clearDueDate} onClear={showDatePill ? clearDate : null}>
            {dateTrigger}
          </Chip>
        ) : (
          dateTrigger
        )}
        {/* After the button, which names itself first and is then drawn anew: the last one named counts. */}
        {isWindow ? <PopoverAnchor virtualRef={placed?.anchor ?? (dateButtonRef as RefObject<HTMLButtonElement>)} /> : null}
        <PopoverContent
          align="start"
          collisionPadding={isWindow ? 8 : undefined}
          data-compact={placed?.place.isCompact ? "" : undefined}
          side={placed?.place.isBeside ? "right" : "bottom"}
          aria-label={isWindow ? copy.chooseDate : undefined}
          className={cn(popoverClasses, "p-(--date-picker-padding)")}
          onCloseAutoFocus={isWindow ? (event) => giveBackToTrigger(event, dateButtonRef.current) : undefined}
          onKeyDown={dropAnswerRepeats}
          sideOffset={isWindow ? 8 : undefined}
        >
          <Calendar
            // The chosen day's month; elsewhere this month, until the screen's phase.
            defaultMonth={isWindow ? (currentDate ?? undefined) : undefined}
            mode="single"
            onSelect={handleDateSelect}
            selected={currentDate ?? undefined}
          />
        </PopoverContent>
      </Popover>

      {isWindow && value.deadline === null ? null : (
        <Popover onOpenChange={handleTimeOpenChange} open={isTimeOpen}>
          {isWindow ? (
            <Chip clearLabel={copy.clearTime} onClear={showTimePill ? clearTime : null}>
              {timeTrigger}
            </Chip>
          ) : (
            timeTrigger
          )}
          <PopoverContent
            align="start"
            aria-label={isWindow ? copy.time : undefined}
            className={cn(popoverClasses, isWindow ? "p-(--time-window-padding)" : "p-(--date-picker-padding)")}
            onCloseAutoFocus={isWindow ? (event) => giveBackToTrigger(event, timeButtonRef.current) : undefined}
            onKeyDown={dropAnswerRepeats}
            sideOffset={isWindow ? 8 : undefined}
          >
            <div className="flex items-center gap-2" onKeyDown={handleTimeKeyDown}>
              <Input
                ref={hourInputRef}
                aria-label={isWindow ? copy.hour : "Hour"}
                autoComplete="off"
                className={timeInputClasses}
                inputMode="numeric"
                max={23}
                min={0}
                onFocus={selectAll}
                onChange={(event) => {
                  if (isWindow) return typeTime(digitsOf(event.target.value), minute);
                  const nextHour = event.target.value.slice(0, 2);
                  setHour(nextHour);
                  applyTime(nextHour, minute);
                }}
                readOnly={readOnly}
                placeholder="HH"
                type={timeInputType}
                value={hour}
              />
              <span className="text-sm font-medium text-muted-foreground">:</span>
              <Input
                aria-label={isWindow ? copy.minute : "Minute"}
                autoComplete="off"
                className={timeInputClasses}
                inputMode="numeric"
                max={59}
                min={0}
                onFocus={selectAll}
                onChange={(event) => {
                  if (isWindow) return typeTime(hour, digitsOf(event.target.value));
                  const nextMinute = event.target.value.slice(0, 2);
                  setMinute(nextMinute);
                  applyTime(hour, nextMinute);
                }}
                readOnly={readOnly}
                placeholder="MM"
                type={timeInputType}
                value={minute}
              />
            </div>
          </PopoverContent>
        </Popover>
      )}

      {value.deadline !== null && !isWindow ? (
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
