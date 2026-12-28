"use client";

import { useEffect, useEffectEvent, useRef, useState, type CSSProperties, type FocusEvent, type KeyboardEvent, type ReactNode, type RefObject } from "react";
import { isSameDay, startOfDay, startOfToday } from "date-fns";
import { useScreenLanguage } from "@/components/layout/redrawn-screen";
import { useSmallWindowPlace, type SmallWindowPlace } from "@/components/shared/date-picker-place";
import { SuggestionRows, type SuggestionRow } from "@/components/shared/suggestion-rows";
import { Calendar } from "@/components/ui/calendar";
import { Input } from "@/components/ui/input";
import { dropKeyRepeats } from "@/components/ui/menu-part";
import { giveBackToTrigger, Popover, PopoverAnchor, PopoverContent } from "@/components/ui/popover";
import { cn } from "@/lib/utils";
import { COMMON_COPY } from "@/lib/copy/common";
import { ITEM_WINDOW_COPY } from "@/lib/copy/item-window";
import { pickCopy } from "@/lib/copy/resource";
import { isImeComposing } from "@/lib/locale/composition";
import { formatDayWord, formatMonthDay, formatTime, renderDateWeekday } from "@/lib/locale/format-date";
import { swallowSecondPress } from "@/lib/press";
import { sameDue, type Due } from "@/lib/utils/deadline-question";
import { SUGGESTED_HOURS, suggestedDates, type SuggestedDate } from "@/lib/utils/suggested-dates";

// The two small windows of a date and its time (SPEC Create and edit windows, Deadline), around whatever button opens
// them: the deadline row's pills, or a step's. The date's lists suggested days, and the calendar takes their place;
// the time's has two fields and suggested times.

type SmallWindowProps = {
  /** The button, as a `PopoverTrigger`, and what stands with it. */
  children: ReactNode;
  buttonRef: RefObject<HTMLButtonElement | null>;
  value: Due;
  /** The side of the button that the small window is level with. */
  align?: "start" | "end";
  readOnly?: boolean;
};

const timeInputClasses = "w-14 text-center tabular-nums";

/** The small windows' surface: a wider radius than a menu (Task 282 Q5). */
const popoverClasses = "w-auto rounded-(--date-picker-radius)";

/** Held on, the key that chose a day would press what gets the focus: the button, which opens it again. */
export const dropAnswerRepeats = (event: KeyboardEvent) => dropKeyRepeats(event, (key) => key === "Enter" || key === " " || key === "Escape");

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

/** The date stays, all day again. */
export const withoutTime = (value: Due): Due => ({ deadline: startOfDay(dayOf(value)).getTime(), deadlineAllDay: true });
export const NO_DUE: Due = { deadline: null, deadlineAllDay: false };

/** How a small window is drawn where it stands. */
const drawnAt = (place: SmallWindowPlace | undefined): { side: "right" | "bottom" | "top"; style?: CSSProperties; "data-compact"?: "" } => ({
  side: place?.isBeside ? "right" : place?.isAbove ? "top" : "bottom",
  "data-compact": place?.isCompact ? "" : undefined,
  style: place === undefined || place.maxHeight === null ? undefined : { maxHeight: place.maxHeight, overflowY: "auto" },
});

/** One that goes away with its button, still open, says that it is gone. */
function useTellGone(isOpen: boolean, onOpenChange?: (isOpen: boolean) => void) {
  const tell = useEffectEvent(() => isOpen && onOpenChange?.(false));
  useEffect(() => () => void tell(), []);
}

/** Beside the window it hangs on a point, level with its top. */
const alignedAt = (place: SmallWindowPlace | undefined, align: "start" | "end") => (place?.isBeside ? "start" : align);

/** The date's small window. `onChoose` hears a finished choice, and nothing when the day that stands is pressed. */
export function DateWindow({ children, buttonRef, value, align = "start", readOnly = false, onChoose, onOpenChange }: SmallWindowProps & { onChoose: (value: Due) => void; onOpenChange?: (isOpen: boolean) => void }) {
  // The days as they were when the list opened: a row gives the day that it shows, over midnight too.
  const [days, setDays] = useState<readonly SuggestedDate[]>([]);
  const [face, setFace] = useState<"list" | "calendar">("list");
  const [isOpen, setIsOpen] = useState(false);
  const language = useScreenLanguage();
  const common = pickCopy(COMMON_COPY, language);
  const copy = pickCopy(ITEM_WINDOW_COPY, language);
  const { placed, place } = useSmallWindowPlace(isOpen ? face : null, buttonRef);
  useTellGone(isOpen, onOpenChange);
  const currentDate = value.deadline === null ? null : new Date(value.deadline);

  function changeOpen(next: boolean) {
    if (next) {
      if (readOnly) return;
      setDays(suggestedDates(new Date()));
      // Not as it closes: it would be seen to change while it fades.
      setFace("list");
      place("list");
    }
    setIsOpen(next);
    onOpenChange?.(next);
  }
  function showCalendar() {
    setFace("calendar");
    place("calendar");
  }
  function chooseDay(day: Date | undefined) {
    // The chosen day pressed again in the calendar is `undefined`.
    const next = day && onDay(day, value);
    if (next && !readOnly && !sameDue(next, value)) onChoose(next);
    changeOpen(false);
  }

  const wordOf = ({ word }: SuggestedDate) => (word === "today" || word === "tomorrow" ? formatDayWord(word, language) : common[word]);
  const rows: SuggestionRow[] = days.map((suggested) => ({
    id: suggested.word,
    label: wordOf(suggested),
    note: renderDateWeekday(language, formatMonthDay(suggested.day, language), suggested.day),
    isChosen: currentDate !== null && isSameDay(currentDate, suggested.day),
    onPress: () => chooseDay(suggested.day),
  }));

  return (
    <Popover onOpenChange={changeOpen} open={isOpen}>
      {children}
      {/* After the button, which names itself first and is then drawn anew: the last one named counts. */}
      <PopoverAnchor virtualRef={placed?.anchor ?? (buttonRef as RefObject<HTMLButtonElement>)} />
      <PopoverContent
        align={alignedAt(placed?.place, align)}
        collisionPadding={8}
        {...drawnAt(placed?.place)}
        aria-label={copy.chooseDate}
        className={cn(popoverClasses, face === "list" ? "p-(--menu-padding)" : "p-(--date-picker-padding)")}
        onCloseAutoFocus={(event) => giveBackToTrigger(event, buttonRef.current)}
        // The calendar lets no click of a day out.
        onClickCapture={(event) => {
          // A day closes the calendar; its month arrows may be pressed fast.
          if (event.detail > 0 && (event.target as Element).closest('[data-slot="calendar-day"]')) swallowSecondPress(event);
        }}
        onKeyDown={dropAnswerRepeats}
        sideOffset={8}
      >
        {face === "list" ? (
          <SuggestionRows label={copy.chooseDate} rows={[...rows, { id: "calendar", label: copy.fromCalendar, onPress: showCalendar }]} />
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
  );
}

/** Whether the time's small window is open, and what stood when it opened; its owner can close it. */
export function useTimeWindow(value: Due, { onDone, onOpenChange }: { onDone?: (before: Due) => void; onOpenChange?: (isOpen: boolean) => void }) {
  const [isOpen, setIsOpen] = useState(false);
  const [before, setBefore] = useState(value);
  useTellGone(isOpen, onOpenChange);
  // Its button went with the date: it does not open by itself with the next one.
  if (isOpen && value.deadline === null) setIsOpen(false);
  return {
    isOpen,
    open: () => {
      setIsOpen(true);
      setBefore(value);
      onOpenChange?.(true);
    },
    close: () => {
      if (!isOpen) return;
      setIsOpen(false);
      onDone?.(before);
      onOpenChange?.(false);
    },
  };
}

/** The time's small window. A digit is told as it is typed (`isTyping`); that the typing ended, by `window`. */
export function TimeWindow({ children, buttonRef, value, align = "start", readOnly = false, window: { isOpen, open, close }, onChange }: SmallWindowProps & { window: ReturnType<typeof useTimeWindow>; onChange: (value: Due, isTyping?: boolean) => void }) {
  const [hour, setHour] = useState("");
  const [minute, setMinute] = useState("");
  const hourInputRef = useRef<HTMLInputElement>(null);
  const language = useScreenLanguage();
  const copy = pickCopy(ITEM_WINDOW_COPY, language);
  const { placed, place } = useSmallWindowPlace(isOpen ? "time" : null, buttonRef);

  /** The fields always say what stands. Without an hour there is no time; one alone is on the hour. */
  function typeTime(nextHour: string, nextMinute: string) {
    if (readOnly) return;
    const isTime = nextHour !== "";
    const minutes = isTime ? nextMinute : "";
    // What would be no time is not taken, nor a minute before its hour.
    if (Number(nextHour) > 23 || Number(minutes) > 59) return;
    setHour(nextHour);
    setMinute(minutes);
    const next = isTime ? { deadline: new Date(dayOf(value)).setHours(Number(nextHour), Number(minutes), 0, 0), deadlineAllDay: false } : withoutTime(value);
    if (!sameDue(next, value)) onChange(next, true);
  }
  /** Told before the small window says that it closed, so that a digit typed before is not a choice of its own. */
  function chooseTime(at: number) {
    const next = { deadline: at, deadlineAllDay: false };
    if (!readOnly && !sameDue(next, value)) onChange(next);
    close();
  }
  function handleKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key !== "Enter" || isImeComposing(event)) return;
    event.preventDefault();
    close();
  }
  function changeOpen(next: boolean) {
    if (!next) return close();
    if (readOnly) return;
    place("time");
    open();
    const draft = getTimeDraft(value);
    setHour(draft.hour);
    setMinute(draft.minute);
    queueMicrotask(() => hourInputRef.current?.focus());
  }

  /** Typing takes the place of what stands there. */
  const selectAll = (event: FocusEvent<HTMLInputElement>) => event.currentTarget.select();

  const rows: SuggestionRow[] = SUGGESTED_HOURS.map((suggested) => {
    const at = startOfDay(dayOf(value)).setHours(suggested);
    return { id: String(suggested), label: formatTime(at, language), isChosen: !value.deadlineAllDay && value.deadline === at, onPress: () => chooseTime(at) };
  });

  return (
    <Popover onOpenChange={changeOpen} open={isOpen}>
      {children}
      <PopoverAnchor virtualRef={placed?.anchor ?? (buttonRef as RefObject<HTMLButtonElement>)} />
      <PopoverContent
        align={alignedAt(placed?.place, align)}
        collisionPadding={8}
        {...drawnAt(placed?.place)}
        aria-label={copy.time}
        className={cn(popoverClasses, "p-(--time-window-padding)")}
        onCloseAutoFocus={(event) => giveBackToTrigger(event, buttonRef.current)}
        onKeyDown={dropAnswerRepeats}
        sideOffset={8}
      >
        <div className="flex items-center gap-2" onKeyDown={handleKeyDown}>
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
        <SuggestionRows label={copy.time} rows={rows} />
      </PopoverContent>
    </Popover>
  );
}
