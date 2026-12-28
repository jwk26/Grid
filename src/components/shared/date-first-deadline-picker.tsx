"use client";

import { useRef, type ReactNode } from "react";
import { Calendar as CalendarIcon, Clock, X } from "lucide-react";
import { useScreenLanguage } from "@/components/layout/redrawn-screen";
import { DateWindow, dropAnswerRepeats, NO_DUE, TimeWindow, useTimeWindow, withoutTime } from "@/components/shared/deadline-windows";
import { PopoverTrigger } from "@/components/ui/popover";
import { useNow } from "@/hooks/use-now";
import { COMMON_COPY } from "@/lib/copy/common";
import { ITEM_WINDOW_COPY } from "@/lib/copy/item-window";
import { pickCopy } from "@/lib/copy/resource";
import { formatDay, formatTime } from "@/lib/locale/format-date";
import { swallowSecondPress } from "@/lib/press";
import type { Due } from "@/lib/utils/deadline-question";

// The deadline row (SPEC Create and edit windows, Deadline): the date and, once there is one, the time, a button
// each (`data-slot="deadline-pill"`, `data-selected` once it holds a value) with the `×` that clears it. Their small
// windows are in `deadline-windows.tsx`. Drawn from tokens in `src/app/parts.css`, in the screen language.

interface DateFirstDeadlinePickerProps {
  value: Due;
  /** `isTyping`: a digit of a time, not a finished choice. */
  onChange: (value: Due, isTyping?: boolean) => void;
  /** A time is given to `onChange` as it is typed, and this hears once that its small window closed. */
  onTimeDone?: (before: Due) => void;
  readOnly?: boolean;
}

/** The date or the time: its button and, once it holds a value, the `×` that clears that value alone. */
export function Chip({ clearLabel, isQuiet = false, onClear, children }: { clearLabel: string; /** A step's. */ isQuiet?: boolean; onClear: (() => void) | null; children: ReactNode }) {
  return (
    <span data-quiet={isQuiet ? "" : undefined} data-slot="deadline-chip">
      {children}
      {onClear === null ? null : (
        <button
          aria-label={clearLabel}
          data-slot="deadline-clear"
          onClick={(event) => {
            // Gone with what it clears: the second press of a double click reaches nothing behind.
            if (event.detail > 0) swallowSecondPress(event);
            onClear();
          }}
          onKeyDown={dropAnswerRepeats}
          type="button"
        >
          <X aria-hidden="true" />
        </button>
      )}
    </span>
  );
}

export function DateFirstDeadlinePicker({ value, onChange, onTimeDone, readOnly = false }: DateFirstDeadlinePickerProps) {
  const dateButtonRef = useRef<HTMLButtonElement>(null);
  const timeButtonRef = useRef<HTMLButtonElement>(null);
  const language = useScreenLanguage();
  const now = useNow([]);
  const common = pickCopy(COMMON_COPY, language);
  const copy = pickCopy(ITEM_WINDOW_COPY, language);
  const time = useTimeWindow(value, { onDone: onTimeDone });
  const currentDate = value.deadline === null ? null : new Date(value.deadline);
  const formattedTime = currentDate === null || value.deadlineAllDay ? null : formatTime(currentDate, language);

  // The `×` goes with what it clears, so the button beside it gets the focus.
  function clearDate() {
    if (readOnly) return;
    dateButtonRef.current?.focus({ preventScroll: true });
    onChange(NO_DUE);
  }
  function clearTime() {
    if (readOnly) return;
    timeButtonRef.current?.focus({ preventScroll: true });
    onChange(withoutTime(value));
    time.close();
  }

  return (
    <div className="flex items-center gap-1.5">
      <DateWindow buttonRef={dateButtonRef} onChoose={(due) => onChange(due)} readOnly={readOnly} value={value}>
        <Chip clearLabel={common.clearDueDate} onClear={currentDate === null ? null : clearDate}>
          <PopoverTrigger asChild={true}>
            {currentDate === null ? (
              <button ref={dateButtonRef} data-slot="deadline-pill" type="button">
                <CalendarIcon aria-hidden="true" />
                {copy.date}
              </button>
            ) : (
              <button ref={dateButtonRef} data-selected="" data-slot="deadline-pill" type="button">
                {formatDay(currentDate, now, language)}
              </button>
            )}
          </PopoverTrigger>
        </Chip>
      </DateWindow>

      {currentDate === null ? null : (
        <TimeWindow buttonRef={timeButtonRef} onChange={onChange} readOnly={readOnly} value={value} window={time}>
          <Chip clearLabel={copy.clearTime} onClear={formattedTime === null ? null : clearTime}>
            <PopoverTrigger asChild={true}>
              {formattedTime === null ? (
                <button ref={timeButtonRef} data-slot="deadline-pill" type="button">
                  <Clock aria-hidden="true" />
                  {copy.time}
                </button>
              ) : (
                <button ref={timeButtonRef} className="tabular-nums" data-selected="" data-slot="deadline-pill" type="button">
                  <Clock />
                  {formattedTime}
                </button>
              )}
            </PopoverTrigger>
          </Chip>
        </TimeWindow>
      )}
    </div>
  );
}
