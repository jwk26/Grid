"use client";

import { useRef, useState, type KeyboardEvent } from "react";
import { ItemMenuRows } from "@/components/grid/item-menu";
import { RedrawnScreen } from "@/components/layout/redrawn-screen";
import { SidebarEntry, type SidebarEntryProps } from "@/components/layout/sidebar-entry";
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
import { isMenuKey, refuseBrowserMenu, usePressedByPointer } from "@/hooks/use-menu-key";
import { isDialogLayerOpen } from "@/lib/dialog-layer";
import { returnFocus } from "@/lib/grid-stop";
import { holdToOpenMenu } from "@/lib/touch-hold";

/**
 * A built-in entry: a click or `Enter` goes to its page, and its menu, Open alone, opens as a card's does
 * (SPEC §Item menus and Grid keyboard): by right-click or a long press at the press, by key beside the entry.
 */
export function SidebarPageEntry({
  href,
  onNavigate,
  ...entry
}: Pick<SidebarEntryProps, "sidebarKey" | "icon" | "label" | "isCurrent" | "isDim" | "children"> & {
  /** `null` until the account's Nodes are read: the entry holds its place and does nothing. */
  href: string | null;
  onNavigate: (href: string) => void;
}) {
  const entryRef = useRef<HTMLButtonElement>(null);
  const [isKeyMenuOpen, setIsKeyMenuOpen] = useState(false);
  const [isPointMenuOpen, setIsPointMenuOpen] = useState(false);
  const chosen = useRef(false);
  const byPointer = usePressedByPointer();
  const open = () => {
    if (href !== null) onNavigate(href);
  };
  const openByKey = () => {
    if (href !== null && !isDialogLayerOpen()) setIsKeyMenuOpen(true);
  };

  function handleKeyDown(event: KeyboardEvent<HTMLButtonElement>) {
    if (!isMenuKey(event)) return;
    event.preventDefault();
    refuseBrowserMenu();
    if (!event.repeat) openByKey();
  }

  // Open runs once the menu has closed and the entry has the focus back, as a click on the entry does.
  function closed(event: Event) {
    event.preventDefault();
    returnFocus(entryRef.current);
    if (!chosen.current) return;
    chosen.current = false;
    open();
  }

  const rows = { subject: { kind: "node", builtIn: true } as const, onRun: () => void (chosen.current = true) };

  return (
    <ContextMenu onOpenChange={setIsPointMenuOpen}>
      <div className="relative flex">
        <ContextMenuTrigger
          onContextMenu={(event) => {
            if (byPointer.current && href !== null) return;
            // The system kept the menu key and sent only this.
            event.preventDefault();
            if (!byPointer.current) openByKey();
          }}
        >
          <SidebarEntry
            {...entry}
            ref={entryRef}
            isMenuOpen={isKeyMenuOpen || isPointMenuOpen}
            onClick={open}
            onKeyDown={handleKeyDown}
            onPointerDown={(event) => {
              if (href !== null) holdToOpenMenu(event.nativeEvent);
            }}
          />
        </ContextMenuTrigger>
        <DropdownMenu open={isKeyMenuOpen} onOpenChange={setIsKeyMenuOpen}>
          <DropdownMenuTrigger asChild>
            {/* As large as the entry, so the menu hangs from the entry and not from its icon. */}
            <span aria-hidden="true" aria-label={entry.label} className="pointer-events-none absolute inset-0" />
          </DropdownMenuTrigger>
          <DropdownMenuContent align="start" onCloseAutoFocus={closed} openedByKey side="right" sideOffset={8}>
            <RedrawnScreen>
              <ItemMenuRows {...rows} Item={DropdownMenuItem} Separator={DropdownMenuSeparator} />
            </RedrawnScreen>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
      <ContextMenuContent onCloseAutoFocus={closed}>
        <RedrawnScreen>
          <ItemMenuRows {...rows} Item={ContextMenuItem} Separator={ContextMenuSeparator} />
        </RedrawnScreen>
      </ContextMenuContent>
    </ContextMenu>
  );
}
