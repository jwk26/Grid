"use client";

import { Fragment, useEffect, useRef, useState, type KeyboardEvent } from "react";
import { RedrawnScreen, useScreenCopy } from "@/components/layout/redrawn-screen";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { DeadlineQuestion } from "@/components/ui/deadline-question";
import { dropKeyRepeats } from "@/components/ui/menu-part";
import type { LateMove, PendingMove } from "@/hooks/use-dnd";
import { COMMON_COPY } from "@/lib/copy/common";
import { MOVE_COPY } from "@/lib/copy/move";
import { settleParticle, settlePlaceParticle } from "@/lib/locale/particles";
import { swallowSecondPress } from "@/lib/press";

/** Held on, the key that dropped the card or that answered would act on what gets the focus. */
const dropRepeats = (event: KeyboardEvent) => dropKeyRepeats(event, (key) => key === "Enter" || key === " " || key === "Escape");

type MoveQuestionProps = {
  move: PendingMove;
  onMove: () => void;
  onStay: () => void;
  /** The question has faded out: gives the focus back, if nothing has it. */
  onGone: (event: Event) => void;
};

/** The question before a card goes into another project or to Home, by a drop on its card or on the path. */
function AskMove({ move, onMove, onStay, onGone }: MoveQuestionProps) {
  const copy = useScreenCopy(MOVE_COPY);
  const common = useScreenCopy(COMMON_COPY);
  const stayRef = useRef<HTMLButtonElement>(null);
  // Opened again while it still fades out, it does not take the focus by itself.
  useEffect(() => {
    if (move) stayRef.current?.focus();
  }, [move]);
  // It keeps its words while it fades out (Phase 60 mi-24).
  const [last, setLast] = useState({ title: "", place: "" });
  const now = move && { title: move.title, place: move.into.title ?? common.home };
  if (now && (now.title !== last.title || now.place !== last.place)) setLast(now);
  const names = [last.title, last.place];

  return (
    <AlertDialog open={move !== null} onOpenChange={(isOpen) => !isOpen && onStay()}>
      <AlertDialogContent
        className="grid-cols-[minmax(0,1fr)] gap-5"
        // The title says it all: a move loses nothing, so there is no text under it.
        aria-describedby={undefined}
        data-width="grid"
        onCloseAutoFocus={onGone}
        // The second press of a double click would act on what lies behind.
        onClick={(event) => event.detail > 0 && swallowSecondPress(event)}
        onKeyDown={dropRepeats}
        tone="caution"
      >
        <AlertDialogHeader className="grid-cols-[minmax(0,1fr)]">
          <AlertDialogTitle data-slot="move-title">
            {settlePlaceParticle(settleParticle(copy.askTitle, last.title), last.place)
              .split(/\{(?:이름|name)\}/)
              .map((part, index) => (
                <Fragment key={index}>
                  {index > 0 ? <span>{names[index - 1]}</span> : null}
                  {part}
                </Fragment>
              ))}
          </AlertDialogTitle>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel ref={stayRef}>{common.cancel}</AlertDialogCancel>
          <AlertDialogAction
            onClick={(event) => {
              // Radix would close it by itself too, which here says that the card stays.
              event.preventDefault();
              onMove();
            }}
          >
            {common.move}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}

/** The question about a move, and after it the one about the deadline of a task that is due after its new project. */
export function MoveQuestions({ late, onExtend, ...ask }: MoveQuestionProps & { late: LateMove; onExtend: () => void }) {
  return (
    <RedrawnScreen>
      <AskMove {...ask} />
      <DeadlineQuestion
        item={late?.item ?? null}
        kind="bit"
        onExtend={onExtend}
        onGone={ask.onGone}
        onStay={ask.onStay}
        open={late !== null}
        parent={late?.parent ?? null}
        title={late?.title ?? ""}
      />
    </RedrawnScreen>
  );
}
