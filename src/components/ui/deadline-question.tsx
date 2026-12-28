"use client";

import { isSameDay } from "date-fns";
import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { useScreenLanguage } from "@/components/layout/redrawn-screen";
import { dropKeyRepeats } from "@/components/ui/menu-part";
import { NamesInText } from "@/components/ui/names-in-text";
import { ITEM_WINDOW_COPY, type ItemWindowCopy } from "@/lib/copy/item-window";
import { pickCopy } from "@/lib/copy/resource";
import { formatFullDate, formatFullDateTime, formatTime, renderDateTime } from "@/lib/locale/format-date";
import type { Language } from "@/lib/locale/language";
import { swallowSecondPress } from "@/lib/press";

type Due = { deadline: number; deadlineAllDay: boolean };

type DeadlineQuestionProps = {
  open: boolean;
  /** A step always has a title. */
  kind: "node" | "bit" | "step";
  /** The item's title as it is typed now. */
  title: string;
  /** Both `null` only while it is closed. */
  item: Due | null;
  parent: (Due & { title: string }) | null;
  /** Its deadline stays: 취소 or `Esc`. */
  onStay: () => void;
  onExtend: () => void;
  /** It has faded out. Left out, its caller gives the focus back itself. */
  onGone?: (event: Event) => void;
};

/** The dates alone, or on the same day what tells them apart: the time, or 종일. */
function dueTexts(item: Due, parent: Due, copy: ItemWindowCopy, language: Language) {
  const needsTime = isSameDay(item.deadline, parent.deadline);
  return [item, parent].map(({ deadline, deadlineAllDay }) => {
    if (!needsTime) return formatFullDate(deadline, language);
    return deadlineAllDay ? renderDateTime(language, formatFullDate(deadline, language), copy.allDay) : formatFullDateTime(deadline, language);
  });
}

/** What the project's date becomes, after the arrow: on the same day only what changes. */
function newDueText(item: Due, parent: Due, copy: ItemWindowCopy, language: Language) {
  if (!isSameDay(item.deadline, parent.deadline)) return formatFullDate(item.deadline, language);
  return item.deadlineAllDay ? copy.allDay : formatTime(item.deadline, language);
}

/** Held on, the key that answered would act on what gets the focus. */
const dropAnswerRepeats = (event: KeyboardEvent) => dropKeyRepeats(event, (key) => key === "Enter" || key === " " || key === "Escape");

/** The question about a deadline later than the parent's (SPEC Create and edit windows). Its caller gives the focus back. */
export function DeadlineQuestion({ open, kind, title, item, parent, onStay, onExtend, onGone }: DeadlineQuestionProps) {
  const language = useScreenLanguage();
  const copy = pickCopy(ITEM_WINDOW_COPY, language);
  // Opened again while it still fades out, it does not take the focus by itself.
  const stayRef = useRef<HTMLButtonElement>(null);
  // Asked again in place, with another date, it begins anew too: a second `Enter` must not answer it unread.
  const asked = open && item && parent ? `${item.deadline} ${item.deadlineAllDay} ${parent.deadline} ${parent.deadlineAllDay}` : null;
  useEffect(() => {
    if (asked !== null) stayRef.current?.focus();
  }, [asked]);
  // It draws its last words while it fades out (Phase 60 mi-24).
  const [last, setLast] = useState({ later: "", ask: "", itemName: "", parentName: "", itemDue: "", parentDue: "", newDue: "" });
  if (open && item !== null && parent !== null) {
    const [itemDue, parentDue] = dueTexts(item, parent, copy, language);
    const name = title.trim();
    const later = { node: copy.projectLater, bit: copy.taskLater, step: copy.stepLater }[kind];
    const now = {
      later: name ? later : copy.untitledLater,
      ask: kind === "step" ? copy.askExtendTask : copy.askExtend,
      itemName: name || (kind === "node" ? copy.untitledProject : copy.untitledTask),
      parentName: parent.title,
      itemDue,
      parentDue,
      newDue: newDueText(item, parent, copy, language),
    };
    if (Object.entries(now).some(([key, text]) => last[key as keyof typeof last] !== text)) setLast(now);
  }

  return (
    <AlertDialog open={open} onOpenChange={(isOpen) => !isOpen && onStay()}>
      <AlertDialogContent
        // A long name is cut, not the card widened.
        className="grid-cols-[minmax(0,1fr)]"
        onCloseAutoFocus={onGone ?? ((event) => event.preventDefault())}
        // The second press of a double click would act on what lies behind.
        onClick={(event) => event.detail > 0 && swallowSecondPress(event)}
        onKeyDown={dropAnswerRepeats}
        tone="caution"
      >
        <AlertDialogHeader className="grid-cols-[minmax(0,1fr)]">
          <AlertDialogTitle>{copy.dueConflict}</AlertDialogTitle>
          <AlertDialogDescription asChild>
            <div data-part="due-question">
              <p>
                <NamesInText names={[last.itemName, last.parentName]} text={last.later} />
              </p>
              <dl>
                <div>
                  <dt>{last.itemName}</dt>
                  <dd>{last.itemDue}</dd>
                </div>
                <div data-kind="parent">
                  <dt>{last.parentName}</dt>
                  {/* What the button makes of it: the date of the item. */}
                  <dd>
                    <s>{last.parentDue}</s> → <strong>{last.newDue}</strong>
                  </dd>
                </div>
              </dl>
              <p>
                <NamesInText names={[last.parentName]} text={last.ask} />
              </p>
            </div>
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel ref={stayRef}>{copy.keepParentDue}</AlertDialogCancel>
          <AlertDialogAction
            onClick={(event) => {
              // Radix would close it by itself too, which here says that nothing is moved.
              event.preventDefault();
              onExtend();
            }}
          >
            {copy.extendParentDue}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
