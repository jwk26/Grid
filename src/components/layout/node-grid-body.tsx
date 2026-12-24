"use client";

import { GridView } from "@/components/grid/grid-view";
import { useAddFlow } from "@/components/layout/add-flow-context";
import { useGridActions } from "@/hooks/use-grid-actions";
import { GRID_TITLE_ID } from "@/lib/grid-stop";
import type { Node } from "@/types";

export function NodeGridBody({
  node,
  nodeId,
}: {
  node: Node | null | undefined;
  nodeId: string;
}) {
  if (node?.systemRole !== null && node?.systemRole !== undefined) {
    return null;
  }

  return <StandardNodeGrid node={node} nodeId={nodeId} />;
}

function StandardNodeGrid({
  node,
  nodeId,
}: {
  node: Node | null | undefined;
  nodeId: string;
}) {
  const { openAddAtCell } = useAddFlow();
  const { moveToTrash } = useGridActions();
  const displayLevel = (node?.level ?? 0) + 1;

  return (
    <>
      <h1 id={GRID_TITLE_ID} className="sr-only">{node?.title ?? "Grid"}</h1>
      <GridView
        level={displayLevel}
        onAddAtCell={openAddAtCell}
        onDelete={(item) => void moveToTrash(item)}
        parentColor={node?.color}
        parentId={nodeId}
      />
    </>
  );
}
