"use client";

import {
  Archive,
  ArrowUpRight,
  Circle,
  CircleArrowUp,
  CircleCheck,
  CircleX,
  Ellipsis,
  Pencil,
  RotateCcw,
  Star,
  StarOff,
  Trash2,
  type LucideIcon,
} from "lucide-react";
import { Fragment, useRef, useState, type PointerEvent, type ReactNode } from "react";
import { KIND_ICONS } from "@/components/icons/kind-icons";
import { PendingLoader } from "@/components/feedback/pending-loader";
import { RedrawnScreen, useScreenCopy, useScreenLanguage } from "@/components/layout/redrawn-screen";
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
import { useArchiveActions } from "@/hooks/use-archive";
import { useBitDetailActions } from "@/hooks/use-bit-detail-actions";
import { addFavorite, removeFavorite } from "@/hooks/use-favorites";
import { promoteBit, useIsPromoting } from "@/hooks/use-promote-bit";
import { COMMON_COPY } from "@/lib/copy/common";
import { PENDING_SENTENCE } from "@/lib/copy/feedback";
import { menuText } from "@/lib/copy/menu";
import { fillName } from "@/lib/copy/resource";
import { dropReportedFailure } from "@/lib/db/write-failure";
import { returnFocus } from "@/lib/grid-stop";
import { menuRows, type MenuAction, type MenuRow, type MenuSubject } from "@/lib/menus/item-menu";
import { cn } from "@/lib/utils";
import type { Bit, Node } from "@/types";

const ICONS: Readonly<Record<MenuAction, LucideIcon>> = {
  open: ArrowUpRight,
  edit: Pencil,
  favorite: Star,
  unfavorite: StarOff,
  complete: CircleCheck,
  reopen: Circle,
  promote: CircleArrowUp,
  archive: Archive,
  trash: Trash2,
  "new-node": KIND_ICONS.node,
  "new-bit": KIND_ICONS.bit,
  restore: RotateCcw,
  delete: CircleX,
};

/** The Grid's keys for the same thing (SPEC); inside the menu they do nothing. */
const SHORTCUTS: Partial<Readonly<Record<MenuAction, string>>> = { open: "↵", trash: "⌫" };

type MenuParts = {
  Item: typeof ContextMenuItem | typeof DropdownMenuItem;
  Separator: typeof ContextMenuSeparator | typeof DropdownMenuSeparator;
};

/** The rows of an item's menu, in the language of the screen around them. */
export function ItemMenuRows({
  subject,
  onRun,
  hasTrashKey = true,
  Item,
  Separator,
}: MenuParts & { subject: MenuSubject; onRun: (action: MenuAction) => void; /** `⌫` does the same on what the menu belongs to. */ hasTrashKey?: boolean }) {
  const { labels, reasons } = menuText(useScreenLanguage());
  return menuRows(subject).map(({ action: row, separated, dim }: MenuRow) => {
    const Icon = ICONS[row];
    return (
      <Fragment key={row}>
        {separated ? <Separator /> : null}
        <Item
          dim={dim !== undefined}
          onSelect={() => onRun(row)}
          reason={dim && reasons[dim]}
          shortcut={row === "trash" && !hasTrashKey ? undefined : SHORTCUTS[row]}
          variant={row === "trash" || row === "delete" ? "danger" : undefined}
        >
          <Icon />
          {labels[row]}
        </Item>
      </Fragment>
    );
  });
}

/**
 * What a card gives its menu: `onEdit` opens the item's editor, wherever the host draws it; `onEnter` is
 * the card's `Enter`, for Open in a menu that was opened by key.
 */
export type CardMenu = { onEdit: () => void; onEnter?: () => void } & (
  | { node: Node; bit?: never; parentLevel?: never }
  | { bit: Bit; parentLevel: number; node?: never }
);

type ItemMenuProps = {
  menu: CardMenu;
  /** The same as a click on the card. */
  onOpen: () => void;
  dragging?: boolean;
  className?: string;
  /** Where the pointer is on the card or its `…`; `null` once it has left both. */
  onPoint?: (event: PointerEvent | null) => void;
  /** A press on either. */
  onPress?: () => void;
  /** The card. `hot`: the pointer is over the card or its `…`, or its menu is open. */
  children: (hot: boolean, isMenuOpen: boolean) => ReactNode;
};

/** Opens the menu of a card's shell or an empty cell under it, as the Grid's context-menu key does. */
export function openMenuByKey(owner: Element | null) {
  owner?.querySelector<HTMLElement>(":scope > [data-menu-anchor]")?.click();
}

/**
 * A card with its menu: the same rows by right-click, at the pointer, by the `…` at its corner, and by
 * key, under the card. The shell is as large as the card and does not lift, fade or blink with it.
 */
export function ItemMenu({ menu, onOpen, dragging = false, className, onPoint, onPress, children }: ItemMenuProps) {
  const { node, bit } = menu;
  const shellRef = useRef<HTMLDivElement>(null);
  const moreRef = useRef<HTMLButtonElement>(null);
  const [pointed, setPointed] = useState(false);
  const [open, setOpen] = useState<"pointer" | "more" | "keys" | null>(null);
  const busy = useIsPromoting(bit?.id ?? null);
  const { archive } = useArchiveActions();
  const { updateBit, moveToTrash } = useBitDetailActions();
  // The `…` is part of the card, so its name follows the screen language, not the device's (D4).
  const moreName = fillName(useScreenCopy(COMMON_COPY).menuOf, (node ?? menu.bit).title);
  // A row that opens something runs once the menu has closed and focus is back on the card, so what
  // opens can take the focus, and gives it back to the card when it closes.
  const afterClose = useRef<(() => void) | null>(null);

  const subject: MenuSubject = node
    ? node.systemRole !== null
      ? { kind: "node", builtIn: true }
      : { kind: "node", builtIn: false, isFavorite: node.favoriteOrder !== null }
    : { kind: "bit", complete: menu.bit.status === "complete", title: menu.bit.title, parentLevel: menu.parentLevel };

  function run(action: MenuAction) {
    switch (action) {
      case "open":
        afterClose.current = (open === "keys" && menu.onEnter) || onOpen;
        return;
      case "edit":
        afterClose.current = menu.onEdit;
        return;
      case "complete":
      case "reopen":
        if (bit) {
          void updateBit(bit.id, { status: action === "complete" ? "complete" : "active" }).catch(dropReportedFailure);
        }
        return;
      case "favorite":
        if (node) void addFavorite(node.id);
        return;
      case "unfavorite":
        if (node) void removeFavorite(node.id);
        return;
      case "promote":
        if (bit) void promoteBit(bit);
        return;
      case "archive":
        if (node) void archive("node", node.id);
        return;
      case "trash":
        void moveToTrash(node ? { id: node.id, type: "node" } : { id: menu.bit.id, type: "bit" });
    }
  }

  function closed(event: Event, opener: HTMLElement | null | undefined) {
    event.preventDefault();
    returnFocus(opener ?? null);
    const then = afterClose.current;
    afterClose.current = null;
    then?.();
  }
  // On a Grid the card's stop; for a Node that is the element around this shell.
  const card = () => (shellRef.current?.closest("[data-grid-stop]") ?? shellRef.current?.firstElementChild) as HTMLElement | null;
  // A touch leaves no pointer behind, so it never makes a card hot.
  const point = (over: boolean) => (event: PointerEvent) => event.pointerType !== "touch" && setPointed(over);
  const rows = { subject, onRun: run };

  return (
    <DropdownMenu open={open === "more"} onOpenChange={(next) => setOpen(next && !busy ? "more" : null)}>
      <ContextMenu onOpenChange={(next) => setOpen(next ? "pointer" : null)}>
        <ContextMenuTrigger
          onContextMenu={(event) => {
            // Busy: neither this menu nor the browser's.
            if (busy) event.preventDefault();
          }}
        >
          <div
            ref={shellRef}
            className={cn("item-shell relative", className)}
            data-item-id={(node ?? menu.bit).id}
            data-item-shell={node ? "node" : "bit"}
            data-hot={pointed || open !== null ? "" : undefined}
            data-dragging={dragging ? "" : undefined}
            onPointerEnter={point(true)}
            onPointerLeave={(event) => {
              point(false)(event);
              onPoint?.(null);
            }}
            onPointerMove={onPoint}
            onPointerDownCapture={onPress}
          >
            {children(pointed || open !== null, open !== null)}
            <DropdownMenuTrigger asChild>
              <button
                ref={moreRef}
                aria-busy={busy || undefined}
                aria-disabled={busy || undefined}
                aria-label={moreName}
                data-part="more"
                // Reached by the pointer; the keyboard opens the menu on the card itself.
                tabIndex={-1}
                data-pressed={open === "more" || open === "keys" ? "" : undefined}
                onClick={(event) => event.stopPropagation()}
                // A press here is never the start of a drag.
                onMouseDown={(event) => event.stopPropagation()}
                onTouchStart={(event) => event.stopPropagation()}
                // Under a menu that it did not open, a press here closes that one, as anywhere else.
                style={open === "pointer" || open === "keys" ? { pointerEvents: "none" } : undefined}
                type="button"
              >
                <Ellipsis aria-hidden="true" />
                <PendingLoader busy={busy} sentence={PENDING_SENTENCE.promote} />
              </button>
            </DropdownMenuTrigger>
            <DropdownMenu open={open === "keys"} onOpenChange={(next) => setOpen(next && !busy ? "keys" : null)}>
              <DropdownMenuTrigger asChild>
                {/* As large as the card, so the menu hangs from the card and not from its `…`. */}
                <span
                  aria-hidden="true"
                  aria-label={moreName}
                  className="pointer-events-none absolute inset-0"
                  data-menu-anchor=""
                  onClick={(event) => {
                    event.stopPropagation();
                    if (!busy) setOpen("keys");
                  }}
                />
              </DropdownMenuTrigger>
              <DropdownMenuContent
                align="start"
                onCloseAutoFocus={(event) => closed(event, card())}
                openedByKey
                side="bottom"
                sideOffset={8}
              >
                <RedrawnScreen>
                  <ItemMenuRows {...rows} Item={DropdownMenuItem} Separator={DropdownMenuSeparator} />
                </RedrawnScreen>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </ContextMenuTrigger>
        <ContextMenuContent onCloseAutoFocus={(event) => closed(event, card())}>
          <RedrawnScreen>
            <ItemMenuRows {...rows} Item={ContextMenuItem} Separator={ContextMenuSeparator} />
          </RedrawnScreen>
        </ContextMenuContent>
      </ContextMenu>
      <DropdownMenuContent
        align="end"
        onCloseAutoFocus={(event) => closed(event, moreRef.current)}
        side="bottom"
        sideOffset={6}
      >
        <RedrawnScreen>
          <ItemMenuRows {...rows} Item={DropdownMenuItem} Separator={DropdownMenuSeparator} />
        </RedrawnScreen>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
