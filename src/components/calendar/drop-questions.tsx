"use client";

import { RedrawnScreen } from "@/components/layout/redrawn-screen";
import { PullWindow } from "@/components/shared/pull-window";
import { DeadlineQuestion } from "@/components/ui/deadline-question";
import type { DropQuestionsProps } from "@/hooks/use-calendar-drop";

/** What a drop on a day asks: about the parent's deadline, and then about what would be late inside. */
export function DropQuestions({ late, pull, onExtend, onPull, onGiveUp, onGone }: DropQuestionsProps) {
  const { parent = null } = late ?? {};
  return (
    <RedrawnScreen>
      <DeadlineQuestion
        item={late?.item ?? null}
        kind={late?.kind ?? "bit"}
        onExtend={onExtend}
        onGone={onGone}
        onStay={onGiveUp}
        open={late !== null}
        parent={parent === null || parent.deadline === null ? null : { title: parent.title, deadline: parent.deadline, deadlineAllDay: parent.deadlineAllDay }}
        title={late?.title ?? ""}
      />
      <PullWindow onAlone={() => onPull([])} onGiveUp={onGiveUp} onGone={onGone} onTogether={onPull} request={pull} />
    </RedrawnScreen>
  );
}
