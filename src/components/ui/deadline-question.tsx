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
import { ITEM_WINDOW_COPY, type ItemWindowCopy } from "@/lib/copy/item-window";
import { fill, pickCopy } from "@/lib/copy/resource";
import { formatFullDate, formatFullDateTime, renderDateTime } from "@/lib/locale/format-date";
import type { Language } from "@/lib/locale/language";
import { swallowSecondPress } from "@/lib/press";

type Due = { deadline: number; deadlineAllDay: boolean };

type DeadlineQuestionProps = {
  open: boolean;
  kind: "node" | "bit";
  /** Both `null` only while it is closed. */
  item: Due | null;
  parent: (Due & { title: string }) | null;
  /** Its deadline stays: 취소 or `Esc`. */
  onStay: () => void;
  onExtend: () => void;
};

/** The dates alone, or on the same day what tells them apart: the time, or 종일. */
function dueTexts(item: Due, parent: Due, copy: ItemWindowCopy, language: Language) {
  const needsTime = isSameDay(item.deadline, parent.deadline);
  return [item, parent].map(({ deadline, deadlineAllDay }) => {
    if (!needsTime) return formatFullDate(deadline, language);
    return deadlineAllDay ? renderDateTime(language, formatFullDate(deadline, language), copy.allDay) : formatFullDateTime(deadline, language);
  });
}

/** Held on, the key that answered would act on what gets the focus. */
const dropAnswerRepeats = (event: KeyboardEvent) => dropKeyRepeats(event, (key) => key === "Enter" || key === " " || key === "Escape");

/** The question about a deadline later than the parent's (SPEC Create and edit windows). Its caller gives the focus back. */
export function DeadlineQuestion({ open, kind, item, parent, onStay, onExtend }: DeadlineQuestionProps) {
  const language = useScreenLanguage();
  const copy = pickCopy(ITEM_WINDOW_COPY, language);
  // Opened again while it still fades out, it does not take the focus by itself.
  const stayRef = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (open) stayRef.current?.focus();
  }, [open]);
  // It draws its last values while it fades out (Phase 60 mi-24).
  const [last, setLast] = useState({ itemName: "", parentName: "", itemDue: "", parentDue: "" });
  if (open && item !== null && parent !== null) {
    const [itemDue, parentDue] = dueTexts(item, parent, copy, language);
    const now = {
      itemName: kind === "node" ? copy.thisProject : copy.thisTask,
      parentName: fill(copy.parentNamed, { 이름: parent.title, name: parent.title }),
      itemDue,
      parentDue,
    };
    if (Object.entries(now).some(([key, text]) => last[key as keyof typeof last] !== text)) setLast(now);
  }
  const [before, after] = copy.laterThanParent.split(/\{(?:날짜|date)\}/);

  return (
    <AlertDialog open={open} onOpenChange={(isOpen) => !isOpen && onStay()}>
      <AlertDialogContent
        // A long name is cut, not the card widened.
        className="grid-cols-[minmax(0,1fr)]"
        onCloseAutoFocus={(event) => event.preventDefault()}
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
                {before}
                <strong>{last.parentDue}</strong>
                {after}
              </p>
              <dl>
                <div>
                  <dt>{last.itemName}</dt>
                  <dd>{last.itemDue}</dd>
                </div>
                <div data-kind="parent">
                  <dt>{last.parentName}</dt>
                  <dd>{last.parentDue}</dd>
                </div>
              </dl>
              <p>{copy.askExtend}</p>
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
