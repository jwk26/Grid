"use client";

import { useParentDue } from "@/components/bit-detail/parent-due";
import { CutTitle, useCardTooltips } from "@/components/grid/cut-title-tooltip";
import { ProjectIcon } from "@/components/icons/project-icons";
import { useScreenCopy } from "@/components/layout/redrawn-screen";
import { fill } from "@/lib/copy/resource";
import { TASK_WINDOW_COPY } from "@/lib/copy/task-window";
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
      <ParentDue />
    </div>
  );
}

/** In the words and the colour of the project's card, and 마감 after a date. */
function ParentDue() {
  const copy = useScreenCopy(TASK_WINDOW_COPY);
  const { mark } = useParentDue();
  if (mark === null) return null;
  return (
    <span data-slot="task-parent-due" data-urgency={mark.urgency ?? undefined}>
      {mark.isDate ? fill(copy.parentDueOn, { 날짜: mark.text, date: mark.text }) : mark.text}
    </span>
  );
}
