"use client";

import { useRef } from "react";
import { Calendar, Clock } from "lucide-react";
import { useScreenCopy, useScreenLanguage } from "@/components/layout/redrawn-screen";
import { Chip } from "@/components/shared/date-first-deadline-picker";
import { DateWindow, NO_DUE, TimeWindow, useTimeWindow, withoutTime } from "@/components/shared/deadline-windows";
import { PopoverTrigger } from "@/components/ui/popover";
import { useNow } from "@/hooks/use-now";
import { ITEM_WINDOW_COPY } from "@/lib/copy/item-window";
import { fill } from "@/lib/copy/resource";
import { TASK_WINDOW_COPY } from "@/lib/copy/task-window";
import { formatDay, formatTime } from "@/lib/locale/format-date";
import type { Due } from "@/lib/utils/deadline-question";
import type { Chunk } from "@/types";

export const dueOf = ({ time, timeAllDay }: Pick<Chunk, "time" | "timeAllDay">): Due => ({ deadline: time, deadlineAllDay: timeAllDay });

/** A finished choice: `date` and `time` say which of the two was chosen or cleared. */
export type StepDue = { due: Due; part: "date" | "time"; isClear: boolean };

type StepDateProps = {
  /** The step's title, and the id of what shows it. */
  title: string;
  titleId: string;
  due: Due;
  onChoose: (choice: StepDue) => void;
  onOpenChange: (isOpen: boolean) => void;
};

/** The button at the end of a step without a date (SPEC Bit Detail Popup, "A step's date and time"). */
export function StepDateButton({ title, due, onChoose, onOpenChange }: Omit<StepDateProps, "titleId">) {
  const copy = useScreenCopy(TASK_WINDOW_COPY);
  const ref = useRef<HTMLButtonElement>(null);
  return (
    <DateWindow align="end" buttonRef={ref} onChoose={(next) => onChoose({ due: next, part: "date", isClear: false })} onOpenChange={onOpenChange} value={due}>
      <PopoverTrigger asChild>
        <button ref={ref} aria-label={fill(copy.setStepDate, { 이름: title, name: title })} data-due="date" data-slot="step-action" type="button">
          <Calendar aria-hidden="true" />
        </button>
      </PopoverTrigger>
    </DateWindow>
  );
}

/** The date and the time under a step's title, a quiet pill each with its `×`, or 시간 while it has none. */
export function StepDates(props: DatedProps) {
  return props.due.deadline === null ? null : <DatedStep {...props} deadline={props.due.deadline} />;
}

type DatedProps = StepDateProps & { onType: (due: Due) => void; onTimeDone: () => void };

function DatedStep({
  title,
  titleId,
  due,
  onChoose,
  onOpenChange,
  onType,
  onTimeDone,
  deadline,
}: DatedProps & { deadline: number }) {
  const copy = useScreenCopy(TASK_WINDOW_COPY);
  const language = useScreenLanguage();
  const { time: timeWord } = useScreenCopy(ITEM_WINDOW_COPY);
  const now = useNow([]);
  const dateRef = useRef<HTMLButtonElement>(null);
  const timeRef = useRef<HTMLButtonElement>(null);
  const timeWindow = useTimeWindow(due, { onDone: onTimeDone, onOpenChange });
  const named = { 이름: title, name: title };
  const [dateId, timeId] = [`${titleId}-date`, `${titleId}-time`];
  return (
    <div data-slot="step-dates">
      <DateWindow buttonRef={dateRef} onChoose={(next) => onChoose({ due: next, part: "date", isClear: false })} onOpenChange={onOpenChange} value={due}>
        <Chip clearLabel={fill(copy.clearStepDate, named)} isQuiet onClear={() => onChoose({ due: NO_DUE, part: "date", isClear: true })}>
          <PopoverTrigger asChild>
            <button ref={dateRef} aria-labelledby={`${titleId} ${dateId}`} data-due="date" data-slot="deadline-pill" id={dateId} type="button">
              {formatDay(deadline, now, language)}
            </button>
          </PopoverTrigger>
        </Chip>
      </DateWindow>
      <TimeWindow
        buttonRef={timeRef}
        onChange={(next, isTyping) => (isTyping ? onType(next) : onChoose({ due: next, part: "time", isClear: false }))}
        value={due}
        window={timeWindow}
      >
        <Chip
          clearLabel={fill(copy.clearStepTime, named)}
          isQuiet
          onClear={
            due.deadlineAllDay
              ? null
              : () => {
                  onChoose({ due: withoutTime(due), part: "time", isClear: true });
                  timeWindow.close();
                }
          }
        >
          <PopoverTrigger asChild>
            <button
              ref={timeRef}
              aria-labelledby={`${titleId} ${timeId}`}
              data-due="time"
              data-empty={due.deadlineAllDay ? "" : undefined}
              data-slot="deadline-pill"
              id={timeId}
              type="button"
            >
              {due.deadlineAllDay ? (
                <>
                  <Clock aria-hidden="true" />
                  {timeWord}
                </>
              ) : (
                formatTime(deadline, language)
              )}
            </button>
          </PopoverTrigger>
        </Chip>
      </TimeWindow>
    </div>
  );
}

/** The same, to look at only. */
export function PlainStepDates({ due }: { due: Due }) {
  const language = useScreenLanguage();
  const now = useNow([]);
  if (due.deadline === null) return null;
  return (
    <div data-slot="step-dates">
      <span data-quiet="" data-slot="deadline-chip">
        <span data-slot="deadline-pill">{formatDay(due.deadline, now, language)}</span>
      </span>
      {due.deadlineAllDay ? null : (
        <span data-quiet="" data-slot="deadline-chip">
          <span data-slot="deadline-pill">{formatTime(due.deadline, language)}</span>
        </span>
      )}
    </div>
  );
}
