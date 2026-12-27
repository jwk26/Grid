"use client";

import { CutTitle, useCardTooltips } from "@/components/grid/cut-title-tooltip";
import { useScreenCopy, useScreenLanguage } from "@/components/layout/redrawn-screen";
import { ProjectChip } from "@/components/shared/project-chip";
import { useNow } from "@/hooks/use-now";
import { fill } from "@/lib/copy/resource";
import { TASK_WINDOW_COPY } from "@/lib/copy/task-window";
import { formatDay } from "@/lib/locale/format-date";
import type { Node } from "@/types";

/**
 * The project the task is in, above the title: its chip and its deadline, to read only (SPEC Bit Detail
 * Popup, Head). What stands under the title is the task's own.
 */
export function ParentLine({ node }: { node: Node }) {
  const tooltips = useCardTooltips({ inWindow: true });
  return (
    <div data-slot="task-parent">
      <ProjectChip project={node}>
        <CutTitle as="span" title={node.title} titleRole="task-parent-name" tooltips={tooltips} />
      </ProjectChip>
      {node.deadline === null ? null : <ParentDue deadline={node.deadline} />}
    </div>
  );
}

/** Always the day itself and without a colour: how near it is, the project's card says. */
function ParentDue({ deadline }: { deadline: number }) {
  const language = useScreenLanguage();
  const copy = useScreenCopy(TASK_WINDOW_COPY);
  const date = formatDay(deadline, useNow([]), language);
  return <span data-slot="task-parent-due">{fill(copy.parentDueOn, { 날짜: date, date })}</span>;
}
