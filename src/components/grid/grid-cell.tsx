import type { ReactNode } from "react";
import { Plus } from "lucide-react";
import { cn } from "@/lib/utils";

type GridCellProps = {
  x: number;
  y: number;
  isEmpty: boolean;
  isDragOver?: boolean;
  /** The Grid's Tab stop, or its menu is open: its `+` shows with either (`globals.css`). */
  isMarked?: boolean;
  children?: ReactNode;
};

export function GridCell({
  x,
  y,
  isEmpty,
  isDragOver = false,
  isMarked = false,
  children,
}: GridCellProps) {
  const showDragOverIndicator = isEmpty && isDragOver;

  return (
    <div
      className={cn(
        "theme-grid-line relative h-full transition-all",
        showDragOverIndicator && "flex min-h-[5rem] items-center justify-center",
      )}
      data-position={`${x},${y}`}
    >
      {children}
      {isMarked && !showDragOverIndicator ? <Plus aria-hidden="true" data-slot="cell-focus-mark" /> : null}
      {showDragOverIndicator ? (
        <div aria-hidden={true} className="pointer-events-none flex h-full w-full items-center justify-center rounded-md">
          <div className="animate-in fade-in-0 zoom-in-95 flex h-[var(--grid-node-size)] w-[var(--grid-node-size)] max-h-full max-w-full items-center justify-center rounded-2xl border-2 border-dashed border-primary/60 bg-primary/5 text-primary/60 duration-150">
            <Plus className="h-5 w-5" />
          </div>
        </div>
      ) : null}
    </div>
  );
}
