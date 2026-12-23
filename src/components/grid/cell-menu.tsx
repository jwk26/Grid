"use client";

import { useEffect, useRef, type ReactNode, type Ref } from "react";
import { ItemMenuRows } from "@/components/grid/item-menu";
import { RedrawnScreen } from "@/components/layout/redrawn-screen";
import {
  ContextMenu,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuSeparator,
  ContextMenuTrigger,
} from "@/components/ui/context-menu";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import type { GridMenuAction } from "@/lib/copy/menu";
import { gridCell, returnFocus, type PageCell } from "@/lib/grid-stop";
import type { Cell } from "@/lib/utils/grid-roving";
import { setCellMenu, useCellMenu, useCellMenuStore } from "@/stores/cell-menu-store";

// The menu of an empty cell (SPEC §Item menus and Grid keyboard): by right-click or a long press at the
// press, and by key under the cell. The Grid has one of each, not one for each of its 162 cells, which made
// it 40 % slower to draw. An open menu stays when a card arrives in its cell; the create then takes the
// nearest empty one.

export type CreateKind = "node" | "bit";

type CellMenuProps = {
  /** The Grid page the menu is on. */
  page: string;
  /** The level of the Node whose Grid it is, `null` on Home. */
  parentLevel: number | null;
  /** Runs once the menu has closed and the cell has the focus back. */
  onCreate: (kind: CreateKind, x: number, y: number) => void;
};

function useCellRows({ page, parentLevel, onCreate }: CellMenuProps) {
  // The cell the menu was opened for: the page may be another by the time it has closed.
  const at = useRef<PageCell | null>(null);
  const chosen = useRef<CreateKind | null>(null);
  return {
    opened: (cell: PageCell) => void (at.current = cell),
    rows: {
      subject: { kind: "cell", parentLevel } as const,
      onRun: (action: GridMenuAction) => void (chosen.current = action === "new-node" ? "node" : "bit"),
    },
    closed(event: Event) {
      event.preventDefault();
      const kind = chosen.current;
      chosen.current = null;
      if (at.current === null) return;
      returnFocus(gridCell(at.current));
      if (kind !== null && at.current.page === page) onCreate(kind, at.current.x, at.current.y);
    },
  };
}

/** The Grid's one menu by pointer, keyed by its page. `ref` is given what opens it, for `openCellMenuAt`. */
export function CellPointerMenu({ ref, ...props }: CellMenuProps & { ref: Ref<HTMLSpanElement> }) {
  const { opened, rows, closed } = useCellRows(props);
  useEffect(() => () => setCellMenu(null), []);

  return (
    <ContextMenu
      onOpenChange={(next) => {
        const { open } = useCellMenuStore.getState();
        if (!next) setCellMenu(null);
        else if (open !== null) opened(open);
      }}
    >
      <ContextMenuTrigger ref={ref} aria-hidden="true" className="hidden">
        <span />
      </ContextMenuTrigger>
      <ContextMenuContent onCloseAutoFocus={closed}>
        <RedrawnScreen>
          <ItemMenuRows {...rows} Item={ContextMenuItem} Separator={ContextMenuSeparator} />
        </RedrawnScreen>
      </ContextMenuContent>
    </ContextMenu>
  );
}

/** Opens the Grid's menu for this cell at the pointer. */
export function openCellMenuAt(opener: HTMLElement | null, cell: PageCell, { clientX, clientY }: { clientX: number; clientY: number }) {
  setCellMenu({ ...cell, by: "pointer" });
  opener?.dispatchEvent(new MouseEvent("contextmenu", { bubbles: true, cancelable: true, clientX, clientY }));
}

/** The menu by key, drawn in the cell that is the stop. `name`: the cell's, which the menu takes. */
export function CellKeyMenu({ x, y, name, ...props }: CellMenuProps & Cell & { name: string }): ReactNode {
  const { opened, rows, closed } = useCellRows(props);
  const isOpen = useCellMenu(x, y) === "keys";
  const setOpen = (next: boolean) => {
    if (next) opened({ page: props.page, x, y });
    setCellMenu(next ? { page: props.page, x, y, by: "keys" } : null);
  };

  return (
    <DropdownMenu open={isOpen} onOpenChange={setOpen}>
      <DropdownMenuTrigger asChild>
        <span
          aria-hidden="true"
          aria-label={name}
          className="pointer-events-none absolute inset-0"
          data-menu-anchor=""
          onClick={() => setOpen(true)}
        />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start" onCloseAutoFocus={closed} openedByKey side="bottom" sideOffset={8}>
        <RedrawnScreen>
          <ItemMenuRows {...rows} Item={DropdownMenuItem} Separator={DropdownMenuSeparator} />
        </RedrawnScreen>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
