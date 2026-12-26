"use client";

import { useRef, useState, type CSSProperties, type FocusEvent, type KeyboardEvent, type ReactNode, type RefObject } from "react";
import { isSameDay, startOfDay, startOfToday } from "date-fns";
import { Calendar as CalendarIcon, Clock, X } from "lucide-react";
import { useScreenLanguage } from "@/components/layout/redrawn-screen";
import { useSmallWindowPlace, type SmallWindowPlace } from "@/components/shared/date-picker-place";
import { SuggestionRows, type SuggestionRow } from "@/components/shared/suggestion-rows";
import { Calendar } from "@/components/ui/calendar";
import { Input } from "@/components/ui/input";
import { dropKeyRepeats } from "@/components/ui/menu-part";
import { giveBackToTrigger, Popover, PopoverAnchor, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { cn } from "@/lib/utils";
import { COMMON_COPY } from "@/lib/copy/common";
import { ITEM_WINDOW_COPY } from "@/lib/copy/item-window";
import { pickCopy } from "@/lib/copy/resource";
import { isImeComposing } from "@/lib/locale/composition";
import { formatDayWord, formatMonthDay, formatTime, renderDateWeekday } from "@/lib/locale/format-date";
import { swallowSecondPress } from "@/lib/press";
import { sameDue, type Due } from "@/lib/utils/deadline-question";
import { SUGGESTED_HOURS, suggestedDates, type SuggestedDate } from "@/lib/utils/suggested-dates";

// The deadline row (SPEC Create and edit windows, Deadline): the date and, once there is one, the time, a button
// each (`data-slot="deadline-pill"`, `data-selected` once it holds a value) with the `×` that clears it. The date's
// small window lists suggested days, and the calendar takes their place; the time's has two fields and suggested
// times. Drawn from tokens in `src/app/parts.css`, in the screen language.

interface DateFirstDeadlinePickerProps {
  value: Due;
  /** `isTyping`: a digit of a time, not a finished choice. */
  onChange: (value: Due, isTyping?: boolean) => void;
  /** A time is given to `onChange` as it is typed, and this hears once that its small window closed. */
  onTimeDone?: (before: Due) => void;
  readOnly?: boolean;
}

const timeInputClasses = "w-14 text-center tabular-nums";

/** The small windows' surface: a wider radius than a menu (Task 282 Q5). */
const popoverClasses = "w-auto rounded-(--date-picker-radius)";

/** Held on, the key that chose a day would press what gets the focus: the button, which opens it again. */
const dropAnswerRepeats = (event: KeyboardEvent) => dropKeyRepeats(event, (key) => key === "Enter" || key === " " || key === "Escape");

/** The time fields take digits alone. */
const digitsOf = (text: string) => text.replace(/\D/g, "").slice(0, 2);

/** Another day keeps the time that was given. */
function onDay(day: Date, { deadline, deadlineAllDay }: Due): Due {
  if (deadline === null || deadlineAllDay) return { deadline: startOfDay(day).getTime(), deadlineAllDay: true };
  const time = new Date(deadline);
  return { deadline: new Date(day).setHours(time.getHours(), time.getMinutes(), 0, 0), deadlineAllDay: false };
}

function getTimeDraft(value: Due): { hour: string; minute: string } {
  if (value.deadline === null || value.deadlineAllDay) return { hour: "", minute: "" };
  const current = new Date(value.deadline);
  return { hour: String(current.getHours()), minute: current.getMinutes().toString().padStart(2, "0") };
}

const dayOf = (value: Due): Date => (value.deadline === null ? startOfToday() : new Date(value.deadline));

/** How a small window is drawn where it stands. */
const drawnAt = (place: SmallWindowPlace | undefined): { side: "right" | "bottom"; style?: CSSProperties; "data-compact"?: "" } => ({
  side: place?.isBeside ? "right" : "bottom",
  "data-compact": place?.isCompact ? "" : undefined,
  style: place === undefined || place.maxHeight === null ? undefined : { maxHeight: place.maxHeight, overflowY: "auto" },
});

/** The date or the time: its button and, once it holds a value, the `×` that clears that value alone. */
function Chip({ clearLabel, onClear, children }: { clearLabel: string; onClear: (() => void) | null; children: ReactNode }) {
  return (
    <span data-slot="deadline-chip">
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
  // The days as they were when the list opened: a row gives the day that it shows, over midnight too.
  const [days, setDays] = useState<readonly SuggestedDate[]>([]);
  const [face, setFace] = useState<"list" | "calendar">("list");
  const [isDateOpen, setIsDateOpen] = useState(false);
  const [isTimeOpen, setIsTimeOpen] = useState(false);
  const [hour, setHour] = useState("");
  const [minute, setMinute] = useState("");
  const [beforeTime, setBeforeTime] = useState(value);
  const dateButtonRef = useRef<HTMLButtonElement>(null);
  const timeButtonRef = useRef<HTMLButtonElement>(null);
  const hourInputRef = useRef<HTMLInputElement>(null);
  const language = useScreenLanguage();
  const common = pickCopy(COMMON_COPY, language);
  const copy = pickCopy(ITEM_WINDOW_COPY, language);
  const dateWindow = useSmallWindowPlace(isDateOpen ? face : null, dateButtonRef);
  const timeWindow = useSmallWindowPlace(isTimeOpen ? "time" : null, timeButtonRef);
  const currentDate = value.deadline === null ? null : new Date(value.deadline);
  const formattedTime = currentDate === null || value.deadlineAllDay ? null : formatTime(currentDate, language);

  /** A finished choice. What stands already is none. */
  function choose(next: Due) {
    if (!readOnly && !sameDue(next, value)) onChange(next);
  }

  function handleDateOpenChange(open: boolean) {
    if (open) {
      if (readOnly) return;
      setDays(suggestedDates(new Date()));
      // Not as it closes: it would be seen to change while it fades.
      setFace("list");
      dateWindow.place("list");
    }
    setIsDateOpen(open);
  }
  function showCalendar() {
    setFace("calendar");
    dateWindow.place("calendar");
  }
  function chooseDay(day: Date | undefined) {
    // The chosen day pressed again in the calendar is `undefined`.
    if (day) choose(onDay(day, value));
    setIsDateOpen(false);
  }

  /** The fields always say what stands. Without an hour there is no time; one alone is on the hour. */
  function typeTime(nextHour: string, nextMinute: string) {
    if (readOnly) return;
    const isTime = nextHour !== "";
    const minutes = isTime ? nextMinute : "";
    // What would be no time is not taken, nor a minute before its hour.
    if (Number(nextHour) > 23 || Number(minutes) > 59) return;
    setHour(nextHour);
    setMinute(minutes);
    const day = dayOf(value);
    const deadline = isTime ? new Date(day).setHours(Number(nextHour), Number(minutes), 0, 0) : startOfDay(day).getTime();
    const next = { deadline, deadlineAllDay: !isTime };
    if (!sameDue(next, value)) onChange(next, true);
  }
  function closeTime() {
    if (!isTimeOpen) return;
    setIsTimeOpen(false);
    onTimeDone?.(beforeTime);
  }
  /** Told before the small window says that it closed, so that a digit typed before is not a choice of its own. */
  function chooseTime(at: number) {
    choose({ deadline: at, deadlineAllDay: false });
    closeTime();
  }

  // The `×` goes with what it clears, so the button beside it gets the focus.
  function clearDate() {
    if (readOnly) return;
    dateButtonRef.current?.focus({ preventScroll: true });
    onChange({ deadline: null, deadlineAllDay: false });
  }
  /** The date stays, all day again. */
  function clearTime() {
    if (readOnly) return;
    timeButtonRef.current?.focus({ preventScroll: true });
    onChange({ deadline: startOfDay(dayOf(value)).getTime(), deadlineAllDay: true });
    closeTime();
  }

  function handleTimeKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key !== "Enter" || isImeComposing(event)) return;
    event.preventDefault();
    closeTime();
  }
  function handleTimeOpenChange(open: boolean) {
    if (!open) return closeTime();
    if (readOnly) return;
    timeWindow.place("time");
    setIsTimeOpen(true);
    setBeforeTime(value);
    const draft = getTimeDraft(value);
    setHour(draft.hour);
    setMinute(draft.minute);
    queueMicrotask(() => hourInputRef.current?.focus());
  }

  /** Typing takes the place of what stands there. */
  const selectAll = (event: FocusEvent<HTMLInputElement>) => event.currentTarget.select();

  const wordOf = ({ word }: SuggestedDate) => (word === "today" || word === "tomorrow" ? formatDayWord(word, language) : common[word]);
  const dayRows: SuggestionRow[] = days.map((suggested) => ({
    id: suggested.word,
    label: wordOf(suggested),
    note: renderDateWeekday(language, formatMonthDay(suggested.day, language), suggested.day),
    isChosen: currentDate !== null && isSameDay(currentDate, suggested.day),
    onPress: () => chooseDay(suggested.day),
  }));
  const timeRows: SuggestionRow[] = SUGGESTED_HOURS.map((suggested) => {
    const at = startOfDay(dayOf(value)).setHours(suggested);
    return { id: String(suggested), label: formatTime(at, language), isChosen: !value.deadlineAllDay && value.deadline === at, onPress: () => chooseTime(at) };
  });

  return (
    <div className="flex items-center gap-1.5">
      <Popover onOpenChange={handleDateOpenChange} open={isDateOpen}>
        <Chip clearLabel={common.clearDueDate} onClear={currentDate === null ? null : clearDate}>
          <PopoverTrigger asChild={true}>
            {currentDate === null ? (
              <button ref={dateButtonRef} data-slot="deadline-pill" type="button">
                <CalendarIcon aria-hidden="true" />
                {copy.date}
              </button>
            ) : (
              <button ref={dateButtonRef} data-selected="" data-slot="deadline-pill" type="button">
                {formatMonthDay(currentDate, language)}
              </button>
            )}
          </PopoverTrigger>
        </Chip>
        {/* After the button, which names itself first and is then drawn anew: the last one named counts. */}
        <PopoverAnchor virtualRef={dateWindow.placed?.anchor ?? (dateButtonRef as RefObject<HTMLButtonElement>)} />
        <PopoverContent
          align="start"
          collisionPadding={8}
          {...drawnAt(dateWindow.placed?.place)}
          aria-label={copy.chooseDate}
          className={cn(popoverClasses, face === "list" ? "p-(--menu-padding)" : "p-(--date-picker-padding)")}
          onCloseAutoFocus={(event) => giveBackToTrigger(event, dateButtonRef.current)}
          // The calendar lets no click of a day out.
          onClickCapture={(event) => {
            // A day closes the calendar; its month arrows may be pressed fast.
            if (event.detail > 0 && (event.target as Element).closest('[data-slot="calendar-day"]')) swallowSecondPress(event);
          }}
          onKeyDown={dropAnswerRepeats}
          sideOffset={8}
        >
          {face === "list" ? (
            <SuggestionRows label={copy.chooseDate} rows={[...dayRows, { id: "calendar", label: copy.fromCalendar, onPress: showCalendar }]} />
          ) : (
            <Calendar
              // The row that asked for it had the focus.
              autoFocus
              defaultMonth={currentDate ?? undefined}
              mode="single"
              onSelect={chooseDay}
              selected={currentDate ?? undefined}
            />
          )}
        </PopoverContent>
      </Popover>

      {currentDate === null ? null : (
        <Popover onOpenChange={handleTimeOpenChange} open={isTimeOpen}>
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
          <PopoverAnchor virtualRef={timeWindow.placed?.anchor ?? (timeButtonRef as RefObject<HTMLButtonElement>)} />
          <PopoverContent
            align="start"
            collisionPadding={8}
            {...drawnAt(timeWindow.placed?.place)}
            aria-label={copy.time}
            className={cn(popoverClasses, "p-(--time-window-padding)")}
            onCloseAutoFocus={(event) => giveBackToTrigger(event, timeButtonRef.current)}
            onKeyDown={dropAnswerRepeats}
            sideOffset={8}
          >
            <div className="flex items-center gap-2" onKeyDown={handleTimeKeyDown}>
              <Input
                ref={hourInputRef}
                aria-label={copy.hour}
                autoComplete="off"
                className={timeInputClasses}
                inputMode="numeric"
                onFocus={selectAll}
                onChange={(event) => typeTime(digitsOf(event.target.value), minute)}
                readOnly={readOnly}
                placeholder="HH"
                type="text"
                value={hour}
              />
              <span className="text-sm font-medium text-muted-foreground">:</span>
              <Input
                aria-label={copy.minute}
                autoComplete="off"
                className={timeInputClasses}
                inputMode="numeric"
                onFocus={selectAll}
                onChange={(event) => typeTime(hour, digitsOf(event.target.value))}
                readOnly={readOnly}
                placeholder="MM"
                type="text"
                value={minute}
              />
            </div>
            <SuggestionRows label={copy.time} rows={timeRows} />
          </PopoverContent>
        </Popover>
      )}
    </div>
  );
}
