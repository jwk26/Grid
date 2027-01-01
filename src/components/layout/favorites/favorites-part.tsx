"use client";

import { useLayoutEffect, useRef, useState } from "react";
import { ProjectIcon } from "@/components/icons/project-icons";
import { FavoriteMenu, type SendProject } from "@/components/layout/favorites/favorite-menu";
import { SidebarEntry } from "@/components/layout/sidebar-entry";
import { Popover, PopoverAnchor } from "@/components/ui/popover";
import { addFavorite } from "@/hooks/use-favorites";
import { useFavoriteMotion } from "@/hooks/use-favorite-motion";
import { useClosesWithPage, useRailPage } from "@/hooks/use-rail-focus";
import { useSidebarCopy } from "@/lib/copy/sidebar";
import { isFocusFree, isGridEntryWanted } from "@/lib/grid-stop";
import { reachRailEdge } from "@/lib/rail-edge";
import { focusRailStop } from "@/lib/rail-stop";
import { favoriteHref, favoriteStop, shownFavorites } from "@/lib/utils/favorites";
import { useQuickCaptureStore } from "@/stores/quick-capture-store";
import type { Node } from "@/types";
import { FavoritesDrawer } from "./favorites-drawer";
import { SlotChooser } from "./slot-chooser";

type FavoritesPartProps = {
  /** In their order; `null` until they are read. */
  favorites: readonly Node[] | null;
  /** The projects above the one in view. */
  idsAbove: ReadonlySet<string>;
  onNavigate: (href: string) => void;
  onSend: SendProject;
  pathname: string;
  /** How many show at most. */
  places: number;
};

/** A dotted slot's place in the rail's Tab stop: it is named by its place, which the next Favorite takes. */
const slotStop = (place: number) => `slot:${place}`;

/**
 * The Favorites on the rail (SPEC §Favorites): as many as have a place, dotted slots for the room left, and the
 * others behind the drawer's button. Each fills the place of another as they come and go, for the focus too.
 */
export function FavoritesPart({ favorites, idsAbove, onNavigate, onSend, pathname, places }: FavoritesPartProps) {
  const copy = useSidebarCopy();
  const page = useRailPage();
  const partRef = useRef<HTMLDivElement>(null);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const { shown, more, slots } = shownFavorites(favorites?.length ?? 0, places);
  if (more === 0 && isDrawerOpen) setIsDrawerOpen(false);
  const openEditWindow = useQuickCaptureStore((state) => state.openEditWindow);

  /** The slot whose press opened the chooser. Taken meanwhile, the chooser hangs from the next one; with none left it goes. */
  const [pressed, setPressed] = useState<number | null>(null);
  const isPressOpen = pressed !== null && slots > 0;
  if (pressed !== null && !isPressOpen) setPressed(null);
  const openSlot = isPressOpen ? Math.min(Math.max(pressed, shown), shown + slots - 1) : null;
  /** New with each press that opens it, so that one still in the page is never taken up again, text and all, without the focus. */
  const [opening, setOpening] = useState(0);
  /** The slot it hung from last, which gets the focus once it has gone. */
  const lastSlot = useRef(0);
  useLayoutEffect(() => {
    if (openSlot !== null) lastSlot.current = openSlot;
  }, [openSlot]);
  useClosesWithPage(openSlot !== null, () => setPressed(null));
  function choose(projectId: string) {
    if (openSlot === null) return;
    setPressed(null);
    void addFavorite(projectId, { lastOf: places });
  }

  useFavoriteMotion(partRef, favorites?.slice(0, shown).map(({ id }) => id) ?? null, page, places);

  // The open drawer goes with its last row, and Radix leaves the focus on nothing.
  const before = useRef({ isDrawerOpen, page });
  useLayoutEffect(() => {
    const { isDrawerOpen: wasOpen, page: wasOn } = before.current;
    before.current = { isDrawerOpen, page };
    if (!wasOpen || more > 0 || wasOn !== page || !isFocusFree() || isGridEntryWanted()) return;
    [...(partRef.current?.querySelectorAll<HTMLElement>('[data-rail-stop][data-sidebar-key="favorite"]') ?? [])].at(-1)?.focus();
  }, [isDrawerOpen, more, page]);

  return (
    <div ref={partRef} data-rail-places="" data-slot="sidebar-favorites">
      {favorites?.slice(0, shown).map((favorite) => {
        const { id, title, icon, color } = favorite;
        const isCurrent = pathname === favoriteHref(id);
        const open = () => onNavigate(favoriteHref(id));
        return (
          <FavoriteMenu
            key={id}
            favorite={favorite}
            isOnScreen={isCurrent || idsAbove.has(id)}
            onEdit={() => openEditWindow({ kind: "node", ...favorite }, favoriteStop(id))}
            onOpen={open}
            onSend={onSend}
          >
            {(menu) => (
              <SidebarEntry
                {...menu}
                data-inside={idsAbove.has(id) ? "" : undefined}
                drawing={<ProjectIcon color={color} name={icon} />}
                isCurrent={isCurrent}
                label={title}
                onClick={open}
                railStop={favoriteStop(id)}
                sidebarKey="favorite"
              />
            )}
          </FavoriteMenu>
        );
      })}
      {favorites === null ? null : (
        <Popover open={openSlot !== null} onOpenChange={(isOpen) => !isOpen && setPressed(null)}>
          {Array.from({ length: slots }, (_, index) => {
            const place = shown + index;
            const isOpen = place === openSlot;
            return (
              <div key={slotStop(place)} className="relative flex">
                <SidebarEntry
                  aria-expanded={isOpen}
                  aria-haspopup="dialog"
                  isOpen={isOpen}
                  label={copy.favoriteSlot}
                  onClick={() => {
                    setPressed(isOpen ? null : place);
                    if (!isOpen) setOpening((count) => count + 1);
                  }}
                  railStop={slotStop(place)}
                  sidebarKey="slot"
                />
                {isOpen ? (
                  <PopoverAnchor asChild>
                    <span ref={reachRailEdge} aria-hidden="true" className="pointer-events-none absolute inset-0" />
                  </PopoverAnchor>
                ) : null}
              </div>
            );
          })}
          <SlotChooser
            key={opening}
            isOwnSlot={(target) => openSlot !== null && target.closest(`[data-rail-stop="${slotStop(openSlot)}"]`) !== null}
            onChoose={choose}
            onGiveBack={() => focusRailStop(slotStop(lastSlot.current))}
          />
        </Popover>
      )}
      {favorites !== null && more > 0 ? (
        <FavoritesDrawer
          favorites={favorites.slice(shown)}
          idsAbove={idsAbove}
          isOpen={isDrawerOpen}
          onNavigate={onNavigate}
          onSend={onSend}
          onOpenChange={setIsDrawerOpen}
          pathname={pathname}
        />
      ) : null}
    </div>
  );
}
