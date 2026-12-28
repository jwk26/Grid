import type { ReactNode } from "react";
import { ProjectIcon } from "@/components/icons/project-icons";
import { projectColorNumber } from "@/lib/utils/project-color";
import type { Node } from "@/types";

/**
 * The project that a task is in: its icon and its name on one pale ground of its colour (SPEC Bit Detail Popup, Head).
 * For a task only. The caller gives the name, with a tooltip or without; what is too long for its place ends in "…".
 */
export function ProjectChip({ project, children }: { project: Pick<Node, "icon" | "color">; children: ReactNode }) {
  return (
    <span data-c={projectColorNumber(project.color)} data-slot="project-chip">
      <ProjectIcon name={project.icon} />
      {children}
    </span>
  );
}
