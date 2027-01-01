"use client";

import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent, type ReactNode, type RefObject } from "react";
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
import { afterSmallLayersClose, dropKeyRepeats } from "@/components/ui/menu-part";
import { isMenuKey, refuseBrowserMenu, usePressedByPointer } from "@/hooks/use-menu-key";
import { useRailPage } from "@/hooks/use-rail-focus";
import { isDialogLayerOpen, isDragActive } from "@/lib/dialog-layer";
import { isFocusFree, returnFocus } from "@/lib/grid-stop";
import type { MenuAction, MenuSubject } from "@/lib/menus/item-menu";
import { RAIL_MENU_GAP, reachRailEdge } from "@/lib/rail-edge";
import { focusPresentStop, stopListOf } from "@/lib/rail-stop";
import { holdToOpenMenu } from "@/lib/touch-hold";

/** What the entry puts on its button. */
export type RailMenuEntry = {
  ref: RefObject<HTMLButtonElement | null>;
  isMenuOpen: boolean;
  onKeyDown: (event: KeyboardEvent<HTMLButtonElement>) => void;
  onPointerDown: (event: PointerEvent<HTMLButtonElement>) => void;
};

type RailMenuProps = {
  subject: MenuSubject;
  label: string;
  /** Not until what the entry leads to is known. */
  isReady?: boolean;
  hasTrashKey?: boolean;
  /** By right-click at the pointer, on a row that it leaves in sight; else beside the entry, since it would cover the icon. */
  isAtPointer?: boolean;
  /** Runs once the menu has closed and the entry has the focus back: it may take the entry, and this menu, away. */
  onRun: (action: MenuAction) => void;
  children: (entry: RailMenuEntry) => ReactNode;
};

/**
 * The menu of an entry of the rail or a row of its drawer, which opens as a card's does (SPEC §Item menus and Grid
 * keyboard): by right-click, a long press or by key, beside the entry.
 */
export function RailMenu({ subject, label, isReady = true, hasTrashKey, isAtPointer = false, onRun, children }: RailMenuProps) {
  const entryRef = useRef<HTMLButtonElement>(null);
  const page = useRailPage();
  // Each menu by the page it was opened on, which may change under it: by a link, a toast's action or a step back.
  const [besidePage, setBesidePage] = useState<string | null>(null);
  const [isByKey, setIsByKey] = useState(false);
  const [pointMenuPage, setPointMenuPage] = useState<string | null>(null);
  const openedOn = besidePage ?? pointMenuPage;
  const chosen = useRef<MenuAction | null>(null);
  /** Where it was opened, for when the entry goes under the open menu. */
  const opened = useRef<{ list: Element | null; path: string } | null>(null);
  const byPointer = usePressedByPointer();

  function begin() {
    const entry = entryRef.current;
    if (entry === null) return;
    opened.current = { list: stopListOf(entry), path: window.location.pathname };
    // The list then knows whose place is taken when it goes; not every press gives it the focus.
    if (document.activeElement !== entry) entry.focus({ preventScroll: true });
  }
  function openBeside(byKey: boolean) {
    // The open drawer is a layer too, but not one that lies over its own rows.
    if (!isReady || isDragActive() || (byKey && isDialogLayerOpen(entryRef.current))) return;
    begin();
    setIsByKey(byKey);
    setBesidePage(page);
  }

  function handleKeyDown(event: KeyboardEvent<HTMLButtonElement>) {
    if (!isMenuKey(event)) return;
    event.preventDefault();
    refuseBrowserMenu();
    if (!event.repeat) openBeside(true);
  }

  useEffect(() => {
    // Radix has no way to close a context menu from outside.
    if (openedOn !== null && openedOn !== page) afterSmallLayersClose(() => undefined);
  }, [openedOn, page]);

  function closed(event: Event) {
    event.preventDefault();
    const action = chosen.current;
    chosen.current = null;
    const entry = entryRef.current;
    // A page that came meanwhile may have given it a place already.
    if (isFocusFree()) {
      if (entry !== null) returnFocus(entry);
      else if (opened.current?.path === window.location.pathname) focusPresentStop(opened.current.list);
    }
    if (action !== null && entry !== null) onRun(action);
  }

  const rows = { subject, hasTrashKey, onRun: (action: MenuAction) => void (chosen.current = action) };
  const content = {
    onCloseAutoFocus: closed,
    // Held, it would go on to close what lies under the menu.
    onEscapeKeyDown: (event: globalThis.KeyboardEvent) => dropKeyRepeats(event, (key) => key === "Escape"),
  };

  return (
    <ContextMenu onOpenChange={(isOpen) => setPointMenuPage(isOpen ? page : null)}>
      <div className="relative flex">
        <ContextMenuTrigger
          onContextMenu={(event) => {
            if (isAtPointer && byPointer.current && isReady) return begin();
            event.preventDefault();
            // Without a press the system kept the menu key and sent only this.
            openBeside(!byPointer.current);
          }}
        >
          {children({
            ref: entryRef,
            isMenuOpen: openedOn !== null,
            onKeyDown: handleKeyDown,
            onPointerDown: (event) => {
              if (isReady) holdToOpenMenu(event.nativeEvent);
            },
          })}
        </ContextMenuTrigger>
        <DropdownMenu open={besidePage !== null} onOpenChange={(isOpen) => setBesidePage(isOpen ? page : null)}>
          <DropdownMenuTrigger asChild>
            {/* From the entry to the rail's edge, so the menu hangs beside the rail and not from the icon. */}
            <span ref={reachRailEdge} aria-hidden="true" aria-label={label} className="pointer-events-none absolute inset-0" />
          </DropdownMenuTrigger>
          <DropdownMenuContent {...content} align="start" openedByKey={isByKey} side="right" sideOffset={RAIL_MENU_GAP}>
            <RedrawnScreen>
              <ItemMenuRows {...rows} Item={DropdownMenuItem} Separator={DropdownMenuSeparator} />
            </RedrawnScreen>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
      <ContextMenuContent {...content}>
        <RedrawnScreen>
          <ItemMenuRows {...rows} Item={ContextMenuItem} Separator={ContextMenuSeparator} />
        </RedrawnScreen>
      </ContextMenuContent>
    </ContextMenu>
  );
}
