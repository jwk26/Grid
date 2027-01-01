"use client";

import { Fragment, useLayoutEffect, useRef, useState } from "react";
import { ProjectIcon } from "@/components/icons/project-icons";
import { FavoriteMenu, type SendProject } from "@/components/layout/favorites/favorite-menu";
import { SidebarEntry } from "@/components/layout/sidebar-entry";
import { Popover, PopoverAnchor } from "@/components/ui/popover";
import { addFavorite } from "@/hooks/use-favorites";
import { useDropAnswer, useFavoriteCard } from "@/hooks/use-drop-answer";
import { useFavoriteMotion } from "@/hooks/use-favorite-motion";
import { useClosesWithPage, useRailPage } from "@/hooks/use-rail-focus";
import { COMMON_COPY } from "@/lib/copy/common";
import { pickCopy } from "@/lib/copy/resource";
import { useSidebarCopy } from "@/lib/copy/sidebar";
import { isFocusFree, isGridEntryWanted } from "@/lib/grid-stop";
import { reachRailEdge } from "@/lib/rail-edge";
import { focusRailStop } from "@/lib/rail-stop";
import { favoriteHref, favoriteStop, shownFavorites } from "@/lib/utils/favorites";
import { useLanguage } from "@/stores/locale-store";
import { useQuickCaptureStore } from "@/stores/quick-capture-store";
import type { Node } from "@/types";
import { CardPlaces, LitWords, PlaceLine } from "./favorite-signals";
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
  /** The project whose card is dragged, and where it would go. */
  const card = useFavoriteCard();
  const answer = useDropAnswer();
  const cardPlace = card !== null && answer?.kind === "favorite" ? answer.place : null;
  const isSlotTaking = cardPlace === shown && slots > 0;
  const lineAt = isSlotTaking ? null : cardPlace;
  /** With all places taken, one more has to go behind the button. */
  const pushed = cardPlace !== null && shown === places ? 1 : 0;
  const { addToFavorites } = pickCopy(COMMON_COPY, useLanguage());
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
    <>
      <CardPlaces count={places} />
      <div ref={partRef} data-lit={card !== null ? "" : undefined} data-rail-places="" data-slot="sidebar-favorites">
        {card !== null ? <LitWords partRef={partRef}>{addToFavorites}</LitWords> : null}
        {favorites?.slice(0, shown).map((favorite, index) => {
          const { id, title, icon, color } = favorite;
          const isCurrent = pathname === favoriteHref(id);
          const open = () => onNavigate(favoriteHref(id));
          return (
            <Fragment key={id}>
              {lineAt === index ? <PlaceLine /> : null}
              <FavoriteMenu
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
                    isBright={card !== null}
                    isCurrent={isCurrent}
                    label={title}
                    onClick={open}
                    railStop={favoriteStop(id)}
                    sidebarKey="favorite"
                  />
                )}
              </FavoriteMenu>
            </Fragment>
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
                    data-taking={isSlotTaking && index === 0 ? "" : undefined}
                    drawing={isSlotTaking && index === 0 && card !== null ? <ProjectIcon color={card.color} name={card.icon} /> : undefined}
                    isBright={card !== null}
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
        {favorites !== null && more + pushed > 0 ? (
          <FavoritesDrawer
            count={more + pushed}
            favorites={favorites.slice(shown)}
            idsAbove={idsAbove}
            isBright={card !== null}
            isOpen={isDrawerOpen}
            onNavigate={onNavigate}
            onSend={onSend}
            onOpenChange={setIsDrawerOpen}
            pathname={pathname}
          />
        ) : null}
      </div>
    </>
  );
}
