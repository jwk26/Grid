"use client";

import { GridView } from "@/components/grid/grid-view";
import { useAddFlow } from "@/components/layout/add-flow-context";
import { useGridActions } from "@/hooks/use-grid-actions";
import { APP_NAME } from "@/lib/constants";
import { GRID_TITLE_ID } from "@/lib/grid-stop";

export default function HomePage() {
  const { openAddAtCell } = useAddFlow();
  const { moveToTrash } = useGridActions();

  return (
    <>
      <h1 id={GRID_TITLE_ID} className="sr-only">{APP_NAME}</h1>
      <GridView
        level={0}
        onAddAtCell={openAddAtCell}
        onDelete={(item) => void moveToTrash(item)}
        parentId={null}
      />
    </>
  );
}
