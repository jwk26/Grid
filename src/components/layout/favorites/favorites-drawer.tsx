"use client";

import { useRef, type ComponentProps, type MouseEvent } from "react";
import { ProjectIcon } from "@/components/icons/project-icons";
import { FavoriteMenu, type SendProject } from "@/components/layout/favorites/favorite-menu";
import type { RailMenuEntry } from "@/components/layout/rail-menu";
import { RedrawnScreen } from "@/components/layout/redrawn-screen";
import { SidebarEntry } from "@/components/layout/sidebar-entry";
import { dropKeyRepeats } from "@/components/ui/menu-part";
import { ScrollWithCue } from "@/components/ui/overflow-cue";
import { Popover, PopoverAnchor, PopoverContent } from "@/components/ui/popover";
import { RailProvider, useClosesWithPage, useRailFocus, useRailPage, useRailTabIndex } from "@/hooks/use-rail-focus";
import { isWindowFocusWanted } from "@/lib/bit-window-focus";
import { fill } from "@/lib/copy/resource";
import { useSidebarCopy } from "@/lib/copy/sidebar";
import { isFocusFree, isGridEntryWanted } from "@/lib/grid-stop";
import { swallowSecondPress } from "@/lib/press";
import { RAIL_MENU_GAP, reachRailEdge } from "@/lib/rail-edge";
import { favoriteHref } from "@/lib/utils/favorites";
import { useQuickCaptureStore } from "@/stores/quick-capture-store";
import type { Node } from "@/types";

/** The button's place in the rail's Tab stop. */
const BUTTON = "drawer";

type RowsProps = {
  favorites: readonly Node[];
  idsAbove: ReadonlySet<string>;
  onChoose: (href: string, event?: MouseEvent) => void;
  onEdit: (favorite: Node) => void;
  onSend: SendProject;
  pathname: string;
};

/** With what the menu's trigger puts on its child, as its right-click. */
type RowProps = RailMenuEntry & Omit<ComponentProps<"button">, keyof RailMenuEntry | "onClick"> & { favorite: Node; isCurrent: boolean; isInside: boolean; onClick: (event: MouseEvent) => void };

function Row({ favorite: { id, title, icon, color }, isCurrent, isInside, isMenuOpen, onKeyDown, ...rest }: RowProps) {
  return (
    <button
      {...rest}
      aria-current={isCurrent ? "page" : undefined}
      // The pointer is on the menu, and the row it belongs to still shows.
      data-hot={isMenuOpen ? "" : undefined}
      data-inside={isInside ? "" : undefined}
      data-rail-stop={id}
      data-slot="sidebar-drawer-row"
      onKeyDown={(event) => {
        dropKeyRepeats(event);
        onKeyDown(event);
      }}
      tabIndex={useRailTabIndex(id, false)}
      type="button"
    >
      <ProjectIcon color={color} name={icon} />
      <span>{title}</span>
    </button>
  );
}

/** One Tab stop with `↑` and `↓`, as the rail: it starts at the page in view, else at the first row. */
function Rows({ favorites, idsAbove, onChoose, onEdit, onSend, pathname }: RowsProps) {
  const current = favorites.find(({ id }) => pathname === favoriteHref(id))?.id ?? null;
  const { rail, railProps } = useRailFocus<HTMLDivElement>(useRailPage(), current, favorites[0].id);
  return (
    <RailProvider value={rail}>
      <div data-slot="sidebar-drawer-rows" {...railProps}>
        {favorites.map((favorite) => {
          const isCurrent = favorite.id === current;
          const isInside = idsAbove.has(favorite.id);
          return (
            <FavoriteMenu
              key={favorite.id}
              favorite={favorite}
              isOnScreen={isCurrent || isInside}
              isRow
              onEdit={() => onEdit(favorite)}
              onOpen={() => onChoose(favoriteHref(favorite.id))}
              onSend={onSend}
            >
              {(menu) => <Row {...menu} favorite={favorite} isCurrent={isCurrent} isInside={isInside} onClick={(event) => onChoose(favoriteHref(favorite.id), event)} />}
            </FavoriteMenu>
          );
        })}
      </div>
    </RailProvider>
  );
}

/**
 * The Favorites that have no place on the rail, behind a button that says how many (SPEC §Favorites, The drawer). A
 * popover, not a menu: a row has a menu of its own (Task 333) and can be dragged (Task 328).
 */
export function FavoritesDrawer({
  count,
  favorites,
  isBright,
  isOpen,
  onNavigate,
  onOpenChange,
  onSend,
  ...rows
}: Omit<RowsProps, "onChoose" | "onEdit"> & {
  /** What the button says; one more while a card is held over the Favorites. */
  count: number;
  isBright: boolean;
  isOpen: boolean;
  onNavigate: (href: string) => void;
  onOpenChange: (isOpen: boolean) => void;
}) {
  const copy = useSidebarCopy();
  const buttonRef = useRef<HTMLButtonElement>(null);
  const openEditWindow = useQuickCaptureStore((state) => state.openEditWindow);
  const name = fill(copy.favoritesMore, { n: count });
  useClosesWithPage(isOpen, () => onOpenChange(false));

  function choose(href: string, event?: MouseEvent) {
    // It fades out, and still has the focus.
    if (!isOpen) return;
    // The second press of a double click would open what lies behind.
    if (event !== undefined && event.detail > 0) swallowSecondPress(event);
    // Before the page is left, which may ask first and gives the focus back to what had it.
    buttonRef.current?.focus();
    onOpenChange(false);
    onNavigate(href);
  }

  function edit(favorite: Node) {
    onOpenChange(false);
    openEditWindow({ kind: "node", ...favorite }, BUTTON);
  }

  const send: SendProject = (action, project, isOnScreen) => {
    // The Grid that comes takes no focus while a layer is open over it.
    if (isOnScreen) onOpenChange(false);
    onSend(action, project, isOnScreen);
  };

  return (
    <Popover open={isOpen} onOpenChange={onOpenChange}>
      <div className="relative flex">
        {/* No Radix trigger: beside an anchor of its own that is drawn twice as it comes, and loses the focus passed to it. */}
        <SidebarEntry
          ref={buttonRef}
          aria-expanded={isOpen}
          aria-haspopup="dialog"
          drawing={<span aria-hidden="true" data-slot="sidebar-drawer-count">+{count}</span>}
          isBright={isBright}
          isOpen={isOpen}
          label={name}
          onClick={() => onOpenChange(!isOpen)}
          sidebarKey={BUTTON}
        />
        <PopoverAnchor asChild>
          {/* From the button to the rail's edge, where the drawer hangs. */}
          <span ref={reachRailEdge} aria-hidden="true" className="pointer-events-none absolute inset-0" />
        </PopoverAnchor>
      </div>
      <PopoverContent
        align="start"
        aria-label={name}
        className="w-(--drawer-width) overflow-hidden p-0"
        collisionPadding={8}
        onCloseAutoFocus={(event) => {
          event.preventDefault();
          // Something else has it, or a Grid or a task window on its way will take it.
          if (isFocusFree() && !isGridEntryWanted() && !isWindowFocusWanted()) buttonRef.current?.focus();
        }}
        // No browser menu, as on the rail.
        onContextMenu={(event) => event.preventDefault()}
        // A press on its button is that button's to answer.
        onInteractOutside={(event) => {
          if (event.target instanceof Element && buttonRef.current?.contains(event.target)) event.preventDefault();
        }}
        onOpenAutoFocus={(event) => {
          event.preventDefault();
          // Radix would not bring a row further down into view.
          if (event.currentTarget instanceof HTMLElement) event.currentTarget.querySelector<HTMLElement>('[data-rail-stop][tabindex="0"]')?.focus();
        }}
        side="right"
        sideOffset={RAIL_MENU_GAP}
      >
        <RedrawnScreen>
          <ScrollWithCue data-slot="sidebar-drawer" viewportTabIndex={-1}>
            <Rows {...rows} favorites={favorites} onChoose={choose} onEdit={edit} onSend={send} />
          </ScrollWithCue>
        </RedrawnScreen>
      </PopoverContent>
    </Popover>
  );
}
