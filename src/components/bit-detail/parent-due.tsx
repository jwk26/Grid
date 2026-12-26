"use client";

import { useScreenCopy, useScreenLanguage } from "@/components/layout/redrawn-screen";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { useCardCounts } from "@/hooks/use-card-counts";
import { useNow } from "@/hooks/use-now";
import { fill } from "@/lib/copy/resource";
import { TASK_WINDOW_COPY } from "@/lib/copy/task-window";
import { formatMonthDay } from "@/lib/locale/format-date";
import { getProjectCardContent } from "@/lib/utils/project-card";
import type { Node } from "@/types";

/**
 * The deadline of the task's project, to read only (SPEC Bit Detail Popup, Head): its date alone, coloured as the
 * project's card is, so without a colour once everything in it is done.
 */
export function ParentDue({ node, deadline }: { node: Node; deadline: number }) {
  const language = useScreenLanguage();
  const copy = useScreenCopy(TASK_WINDOW_COPY);
  const { nodes } = useCardCounts(null);
  const now = useNow([deadline]);
  const urgency = getProjectCardContent(node, nodes.get(node.id), now, language).due?.urgency ?? undefined;
  const date = formatMonthDay(deadline, language);
  return (
    <TooltipProvider>
      <Tooltip>
        <TooltipTrigger asChild>
          <span
            aria-label={fill(copy.parentDue, { 날짜: date, date })}
            data-slot="task-parent-due"
            data-urgency={urgency}
            role="note"
            tabIndex={0}
          >
            {date}
          </span>
        </TooltipTrigger>
        <TooltipContent collisionPadding={8} side="bottom">
          {copy.parentDueHint}
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
}
