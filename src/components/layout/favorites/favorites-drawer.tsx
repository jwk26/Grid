"use client";

import { useRef, type ComponentProps, type MouseEvent } from "react";
import { ProjectIcon } from "@/components/icons/project-icons";
import { FavoriteMenu, type FavoriteEntry, type SendProject } from "@/components/layout/favorites/favorite-menu";
import { Gap, GAP, nameOf, withSource } from "@/components/layout/favorites/favorite-signals";
import { RedrawnScreen } from "@/components/layout/redrawn-screen";
import { SidebarEntry } from "@/components/layout/sidebar-entry";
import { dropKeyRepeats } from "@/components/ui/menu-part";
import { ScrollWithCue } from "@/components/ui/overflow-cue";
import { Popover, PopoverAnchor, PopoverContent } from "@/components/ui/popover";
import { useFavoriteMotion } from "@/hooks/use-favorite-motion";
import { RailProvider, useClosesWithPage, useRailFocus, useRailPage, useRailTabIndex } from "@/hooks/use-rail-focus";
import { isWindowFocusWanted } from "@/lib/bit-window-focus";
import { fill } from "@/lib/copy/resource";
import { isDragActive } from "@/lib/dialog-layer";
import { useSidebarCopy } from "@/lib/copy/sidebar";
import { isFocusFree, isGridEntryWanted } from "@/lib/grid-stop";
import { swallowSecondPress } from "@/lib/press";
import { RAIL_MENU_GAP, reachRailEdge } from "@/lib/rail-edge";
import { favoriteHref } from "@/lib/utils/favorites";
import { useQuickCaptureStore } from "@/stores/quick-capture-store";
import type { Node } from "@/types";

/** One more box behind, and three dots: there are more (user, 2027-01-01). Drawn as the project icons, without a colour. */
const MoreDrawing = () => (
  <svg
    aria-hidden="true"
    data-slot="sidebar-more"
    fill="none"
    stroke="currentColor"
    strokeLinecap="round"
    strokeLinejoin="round"
    strokeWidth={1.15}
    viewBox="0 0 32 32"
  >
    <rect data-face="paper" height="24.5" rx="5.5" width="24.5" x="6" y="1.5" />
    <rect data-face="paper" height="24.5" rx="5.5" width="24.5" x="1.5" y="6" />
    {[7, 13.75, 20.5].map((x) => (
      <circle key={x} cx={x} cy="18.25" data-face="ink" r="2.7" stroke="none" />
    ))}
  </svg>
);

/** The button's place in the rail's Tab stop. */
const BUTTON = "drawer";

type RowsProps = {
  /** All the Favorites. */
  order: readonly Node[];
  /** Those in the drawer, with the gap for what is held. */
  rows: readonly (Node | typeof GAP)[];
  /** The one of them that is dragged. */
  source: Node | null;
  idsAbove: ReadonlySet<string>;
  onChoose: (href: string, event?: MouseEvent) => void;
  onEdit: (favorite: Node) => void;
  onSend: SendProject;
  pathname: string;
};

/** With what the menu's trigger puts on its child, as its right-click. */
type RowProps = FavoriteEntry & Omit<ComponentProps<"button">, keyof FavoriteEntry | "onClick"> & { favorite: Node; isCurrent: boolean; isInside: boolean; onClick: (event: MouseEvent) => void };

function Row({ favorite: { id, title, icon, color }, isCurrent, isInside, isMenuOpen, describedBy, onKeyDown, ...rest }: RowProps) {
  return (
    <button
      {...rest}
      aria-current={isCurrent ? "page" : undefined}
      aria-describedby={describedBy}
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
function Rows({ order, rows, source, idsAbove, onChoose, onEdit, onSend, pathname }: RowsProps) {
  const shown = withSource(rows, source, order);
  const favorites = shown.filter((row) => row !== GAP);
  const current = favorites.find(({ id }) => pathname === favoriteHref(id))?.id ?? null;
  const { rail, railProps } = useRailFocus<HTMLDivElement>(useRailPage(), current, favorites[0]?.id ?? "");
  useFavoriteMotion(railProps.ref, rows.map(nameOf), useRailPage(), 0);
  return (
    <RailProvider value={rail}>
      <div data-slot="sidebar-drawer-rows" {...railProps}>
        {shown.map((favorite) => {
          if (favorite === GAP) return <Gap key="gap" />;
          const isCurrent = favorite.id === current;
          const isInside = idsAbove.has(favorite.id);
          return (
            <FavoriteMenu
              key={favorite.id}
              favorite={favorite}
              isOnScreen={isCurrent || isInside}
              isRow
              place={order.indexOf(favorite)}
              onEdit={() => onEdit(favorite)}
              onOpen={() => onChoose(favoriteHref(favorite.id))}
              onSend={onSend}
            >
              {(menu) => <Row {...menu} favorite={favorite} isCurrent={isCurrent} isInside={isInside} data-origin={favorite === source ? "" : undefined} onClick={(event) => onChoose(favoriteHref(favorite.id), event)} />}
            </FavoriteMenu>
          );
        })}
      </div>
    </RailProvider>
  );
}

/**
 * The Favorites that have no place on the rail, behind a button that says how many (SPEC §Favorites, The drawer). A
 * popover, not a menu: a row has a menu of its own (Task 333) and is dragged (Task 328).
 */
export function FavoritesDrawer({
  count,
  isBright,
  isComing,
  isTaking,
  isOpen,
  onNavigate,
  onOpenChange,
  onSend,
  onUse,
  ...rows
}: Omit<RowsProps, "onChoose" | "onEdit"> & {
  /** What the button says; one more while a card is held over the Favorites. */
  count: number;
  isBright: boolean;
  /** There is no drawer yet: it shows where the last Favorite would go. */
  isComing: boolean;
  /** What is held would go in, and the drawer is closed. */
  isTaking: boolean;
  isOpen: boolean;
  onNavigate: (href: string) => void;
  onOpenChange: (isOpen: boolean) => void;
  /** A press or a key in it: one that opened for what was held stays open then. */
  onUse: () => void;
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
          drawing={<MoreDrawing />}
          data-coming={isComing ? "" : undefined}
          data-taking={isTaking ? "" : undefined}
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
        onKeyDownCapture={onUse}
        onPointerDownCapture={onUse}
        // No browser menu, as on the rail.
        onContextMenu={(event) => event.preventDefault()}
        // A press on its button is that button's to answer.
        onInteractOutside={(event) => {
          if (!(event.target instanceof Element)) return;
          // And one on a Favorite may lift it, with the rows as places; its click closes the drawer.
          if (buttonRef.current?.contains(event.target) || event.target.closest('[data-rail-stop][data-sidebar-key="favorite"]')) event.preventDefault();
        }}
        onOpenAutoFocus={(event) => {
          event.preventDefault();
          // Opened for a Favorite that is moved by key, which keeps the focus.
          if (isDragActive()) return;
          // Radix would not bring a row further down into view.
          if (event.currentTarget instanceof HTMLElement) event.currentTarget.querySelector<HTMLElement>('[data-rail-stop][tabindex="0"]')?.focus();
        }}
        side="right"
        sideOffset={RAIL_MENU_GAP}
      >
        <RedrawnScreen>
          <ScrollWithCue data-slot="sidebar-drawer" viewportTabIndex={-1}>
            <Rows {...rows} onChoose={choose} onEdit={edit} onSend={send} />
          </ScrollWithCue>
        </RedrawnScreen>
      </PopoverContent>
    </Popover>
  );
}
