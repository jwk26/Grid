"use client";

import { useEffect, useRef, type KeyboardEvent } from "react";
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
import { dropKeyRepeats } from "@/components/ui/menu-part";
import { swallowSecondPress } from "@/lib/press";

type DiscardQuestionProps = {
  open: boolean;
  title: string;
  body: string;
  /** The button that keeps the text. It has the focus. */
  stay: string;
  discard: string;
  /** The text is kept: that button or `Esc`. */
  onStay: () => void;
  onDiscard: () => void;
  /** The question has faded out: gives the focus to the text, if nothing has it. */
  onGone: () => void;
};

/** Held on, the key that answered would act on what gets the focus. */
const dropAnswerRepeats = (event: KeyboardEvent) => dropKeyRepeats(event, (key) => key === "Enter" || key === " " || key === "Escape");

/** The question before text is lost (SPEC §Feedback copy): quick add's and the windows', each with its own words. */
export function DiscardQuestion({ open, title, body, stay, discard, onStay, onDiscard, onGone }: DiscardQuestionProps) {
  // Opened again while it still fades out, it does not take the focus by itself.
  const stayRef = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (open) stayRef.current?.focus();
  }, [open]);
  return (
    <AlertDialog open={open} onOpenChange={(isOpen) => !isOpen && onStay()}>
      <AlertDialogContent
        className="gap-5"
        data-width="grid"
        onCloseAutoFocus={(event) => {
          event.preventDefault();
          onGone();
        }}
        onKeyDown={dropAnswerRepeats}
        // The second press of a double click on a button would leave the text, or act on what lies behind.
        // One by key has no second press.
        onClick={(event) => event.detail > 0 && swallowSecondPress(event)}
        tone="stop"
      >
        <AlertDialogHeader>
          <AlertDialogTitle>{title}</AlertDialogTitle>
          <AlertDialogDescription>{body}</AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel ref={stayRef}>{stay}</AlertDialogCancel>
          <AlertDialogAction
            variant="danger"
            onClick={(event) => {
              // Radix would close it by itself too, which here says that the text is kept.
              event.preventDefault();
              onDiscard();
            }}
          >
            {discard}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
