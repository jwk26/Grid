"use client";

import { CutTitle, useCardTooltips } from "@/components/grid/cut-title-tooltip";
import { ProjectIcon } from "@/components/icons/project-icons";
import { useScreenCopy, useScreenLanguage } from "@/components/layout/redrawn-screen";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { useCardCounts } from "@/hooks/use-card-counts";
import { useNow } from "@/hooks/use-now";
import { fill } from "@/lib/copy/resource";
import { TASK_WINDOW_COPY } from "@/lib/copy/task-window";
import { formatMonthDay } from "@/lib/locale/format-date";
import { getProjectCardContent } from "@/lib/utils/project-card";
import { projectColorNumber } from "@/lib/utils/project-color";
import type { Node } from "@/types";

/**
 * The project the task is in, above the title: its icon, its name and its deadline, to read only (SPEC Bit Detail
 * Popup, Head). What stands under the title is the task's own.
 */
export function ParentLine({ node }: { node: Node }) {
  const tooltips = useCardTooltips({ inWindow: true });
  return (
    <div data-slot="task-parent">
      <span data-c={projectColorNumber(node.color)} data-slot="item-tile">
        <ProjectIcon name={node.icon} />
      </span>
      <CutTitle as="span" title={node.title} titleRole="task-parent-name" tooltips={tooltips} />
      {node.deadline === null ? null : <ParentDue deadline={node.deadline} node={node} />}
    </div>
  );
}

/** Its date, coloured as the project's card is, so without a colour once everything in it is done. */
function ParentDue({ node, deadline }: { node: Node; deadline: number }) {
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
            {fill(copy.parentDueOn, { 날짜: date, date })}
          </span>
        </TooltipTrigger>
        <TooltipContent collisionPadding={8} side="bottom">
          {copy.parentDueHint}
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
}
