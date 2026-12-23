"use client";

import { useState } from "react";
import { EditNodeDialog } from "@/components/grid/edit-node-dialog";
import { GridView } from "@/components/grid/grid-view";
import { OnboardingHints } from "@/components/grid/onboarding-hints";
import { useAddFlow } from "@/components/layout/add-flow-context";
import { useGridActions } from "@/hooks/use-grid-actions";
import { APP_NAME } from "@/lib/constants";
import { GRID_TITLE_ID } from "@/lib/grid-stop";
import type { Node } from "@/types";

export default function HomePage() {
  const { openAddAtCell } = useAddFlow();
  const { moveToTrash } = useGridActions();
  const [editingNode, setEditingNode] = useState<Node | null>(null);
  // Kept after the dialog closes, which is when it takes the focus back.
  const [editOpener, setEditOpener] = useState<HTMLElement | null>(null);

  return (
    <>
      <h1 id={GRID_TITLE_ID} className="sr-only">{APP_NAME}</h1>
      <GridView
        level={0}
        onAddAtCell={openAddAtCell}
        onDelete={(item) => void moveToTrash(item)}
        onNodeEditClick={(node) => {
          setEditOpener(document.activeElement as HTMLElement | null);
          setEditingNode(node);
        }}
        parentId={null}
      />
      <OnboardingHints />
      <EditNodeDialog
        level={editingNode?.level ?? 0}
        node={editingNode}
        onOpenChange={(open) => {
          if (!open) setEditingNode(null);
        }}
        open={editingNode !== null}
        opener={editOpener}
      />
    </>
  );
}
