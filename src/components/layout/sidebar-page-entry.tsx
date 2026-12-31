"use client";

import { useEffect, useRef, useState, type KeyboardEvent } from "react";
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
import { useRailPage } from "@/hooks/use-rail-focus";
import { isMenuKey, refuseBrowserMenu, usePressedByPointer } from "@/hooks/use-menu-key";
import { afterSmallLayersClose } from "@/components/ui/menu-part";
import { isDialogLayerOpen } from "@/lib/dialog-layer";
import { isFocusFree, returnFocus } from "@/lib/grid-stop";
import { RAIL_MENU_GAP, reachRailEdge } from "@/lib/rail-edge";
import { holdToOpenMenu } from "@/lib/touch-hold";

/**
 * A built-in entry: a click or `Enter` goes to its page, and its menu, Open alone, opens as a card's does
 * (SPEC §Item menus and Grid keyboard): by right-click or a long press at the press, by key beside the entry.
 */
export function SidebarPageEntry({
  href,
  onNavigate,
  ...entry
}: Pick<SidebarEntryProps, "sidebarKey" | "icon" | "label" | "markedName" | "isCurrent" | "children"> & {
  /** `null` until the account's Nodes are read: the entry holds its place and does nothing. */
  href: string | null;
  onNavigate: (href: string) => void;
}) {
  const entryRef = useRef<HTMLButtonElement>(null);
  const page = useRailPage();
  // Each menu by the page it was opened on, which may change under it: by a link, a toast's action or a step back.
  const [keyMenuPage, setKeyMenuPage] = useState<string | null>(null);
  const [pointMenuPage, setPointMenuPage] = useState<string | null>(null);
  const openedOn = keyMenuPage ?? pointMenuPage;
  const chosen = useRef(false);
  const byPointer = usePressedByPointer();
  const open = () => {
    if (href !== null) onNavigate(href);
  };
  const openByKey = () => {
    if (href !== null && !isDialogLayerOpen()) setKeyMenuPage(page);
  };

  function handleKeyDown(event: KeyboardEvent<HTMLButtonElement>) {
    if (!isMenuKey(event)) return;
    event.preventDefault();
    refuseBrowserMenu();
    if (!event.repeat) openByKey();
  }

  useEffect(() => {
    // Radix has no way to close a context menu from outside.
    if (openedOn !== null && openedOn !== page) afterSmallLayersClose(() => undefined);
  }, [openedOn, page]);

  // Open runs once the menu has closed and the entry has the focus back, as a click on the entry does.
  function closed(event: Event) {
    event.preventDefault();
    // A page that came meanwhile may have given it a place already.
    if (isFocusFree()) returnFocus(entryRef.current);
    if (!chosen.current) return;
    chosen.current = false;
    open();
  }

  const rows = { subject: { kind: "node", builtIn: true } as const, onRun: () => void (chosen.current = true) };

  return (
    <ContextMenu onOpenChange={(isOpen) => setPointMenuPage(isOpen ? page : null)}>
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
            isMenuOpen={openedOn !== null}
            onClick={open}
            onKeyDown={handleKeyDown}
            onPointerDown={(event) => {
              if (href !== null) holdToOpenMenu(event.nativeEvent);
            }}
          />
        </ContextMenuTrigger>
        <DropdownMenu open={keyMenuPage !== null} onOpenChange={(isOpen) => setKeyMenuPage(isOpen ? page : null)}>
          <DropdownMenuTrigger asChild>
            {/* From the entry to the rail's edge, so the menu hangs beside the rail and not from the icon. */}
            <span ref={reachRailEdge} aria-hidden="true" aria-label={entry.label} className="pointer-events-none absolute inset-0" />
          </DropdownMenuTrigger>
          <DropdownMenuContent align="start" onCloseAutoFocus={closed} openedByKey side="right" sideOffset={RAIL_MENU_GAP}>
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
