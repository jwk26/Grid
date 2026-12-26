import type { ReactNode } from "react";
import { Plus } from "lucide-react";

type GridCellProps = {
  x: number;
  y: number;
  /** The Grid's Tab stop, or its menu is open: its `+` shows with either (`globals.css`). */
  isMarked?: boolean;
  children?: ReactNode;
};

export function GridCell({ x, y, isMarked = false, children }: GridCellProps) {
  return (
    <div className="theme-grid-line relative h-full" data-position={`${x},${y}`}>
      {children}
      {isMarked ? <Plus aria-hidden="true" data-slot="cell-focus-mark" /> : null}
    </div>
  );
}
