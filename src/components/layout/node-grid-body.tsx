"use client";

import { useState } from "react";
import { EditNodeDialog } from "@/components/grid/edit-node-dialog";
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
  const [editingNode, setEditingNode] = useState<Node | null>(null);
  // Kept after the dialog closes, which is when it takes the focus back.
  const [editOpener, setEditOpener] = useState<HTMLElement | null>(null);
  const displayLevel = (node?.level ?? 0) + 1;

  return (
    <>
      <h1 id={GRID_TITLE_ID} className="sr-only">{node?.title ?? "Grid"}</h1>
      <GridView
        level={displayLevel}
        onAddAtCell={openAddAtCell}
        onDelete={(item) => void moveToTrash(item)}
        onNodeEditClick={(node) => {
          setEditOpener(document.activeElement as HTMLElement | null);
          setEditingNode(node);
        }}
        parentColor={node?.color}
        parentId={nodeId}
      />
      <EditNodeDialog
        level={editingNode?.level ?? 0}
        node={editingNode}
        onOpenChange={(open) => {
          if (!open) {
            setEditingNode(null);
          }
        }}
        open={editingNode !== null}
        opener={editOpener}
      />
    </>
  );
}
